require("dotenv").config();
const express = require("express");
const path = require("path");
const http = require("http");
const socketIO = require("socket.io");
const { connectToBird, birdEmitter } = require("./birdClient");
const { initSocketServer } = require("./socketServer");
const characterService = require("./services/characterService");

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: "*", 
    methods: ["GET", "POST"]
  },
  pingTimeout: 60000,
  pingInterval: 25000
});

app.use(express.static(path.join(__dirname, "public")));
app.use('/data', express.static(path.join(__dirname, "data")));
app.use(express.json());

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.get('/admin', (req, res) => {
  const adminKey = req.query.key;
  const validKey = process.env.ADMIN_KEY || 'admin123';
  
  if (adminKey !== validKey) {
    return res.status(403).send(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Access Denied</title>
        <style>
          body { 
            font-family: Arial, sans-serif; 
            background: #000; 
            color: #fff; 
            display: flex; 
            align-items: center; 
            justify-content: center; 
            height: 100vh; 
            margin: 0;
          }
          .container { text-align: center; }
          h1 { color: #ff6b35; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>🚫 Access Denied</h1>
          <p>Invalid admin key. Access to admin panel is restricted.</p>
        </div>
      </body>
      </html>
    `);
  }
  
  res.sendFile(path.join(__dirname, "public", "admin.html"));
});

app.get('/config', (req, res) => {
  res.json({
    contract: CONTRACT,
    bondingTarget: process.env.BONDING_TARGET
  });
});

app.get('/token-overview', async (req, res) => {
  try {
    const options = {
      method: 'GET',
      headers: {
        accept: 'application/json',
        'x-chain': process.env.CHAIN || 'solana',
        'X-API-KEY': process.env.BIRDEYE_API
      }
    };

    const response = await fetch(`https://public-api.birdeye.so/defi/token_overview?address=${CONTRACT}&ui_amount_mode=scaled`, options);
    const data = await response.json();
    
    if (data.success && data.data) {
      const marketcap = data.data.fdv || data.data.marketCap || 0;
      const price = data.data.price || 0;
      
      res.json({
        success: true,
        marketcap: marketcap,
        price: price,
        symbol: data.data.symbol,
        name: data.data.name
      });
    } else {
      res.json({
        success: false,
        error: 'Token not found or API error'
      });
    }
  } catch (error) {
    console.error('[Token Overview] Error:', error);
    res.json({
      success: false,
      error: error.message
    });
  }
});

app.get('/character', async (req, res) => {
  try {
    const character = await characterService.loadCharacter();
    if (!character) {
      return res.json({ success: false, error: 'No character found' });
    }
    
    const timeUntilNext = characterService.getTimeUntilNextUpdate(character);
    
    res.json({
      success: true,
      character: character,
      timeUntilNext: timeUntilNext
    });
  } catch (error) {
    console.error('[Character] Error:', error);
    res.json({
      success: false,
      error: error.message
    });
  }
});

app.post('/character/create', async (req, res) => {
  try {
    const { name, age, gender, hairColor, eyeColor, personality } = req.body;
    
    if (!name || !age || !gender || !hairColor || !eyeColor || !personality) {
      return res.json({
        success: false,
        error: 'All character fields are required'
      });
    }
    
    const character = await characterService.createCharacter({
      name, age: parseInt(age), gender, hairColor, eyeColor, personality
    });
    
    res.json({
      success: true,
      character: character
    });
  } catch (error) {
    console.error('[Character Create] Error:', error);
    res.json({
      success: false,
      error: error.message
    });
  }
});

app.post('/character/create-random', async (req, res) => {
  try {
    // Create unique job ID
    const jobId = Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    
    // Store job info
    activeJobs.set(jobId, {
      type: 'character_creation',
      status: 'processing',
      createdAt: Date.now()
    });

    console.log('[Character Job] Starting async character creation:', jobId);

    // Return job ID immediately (under 30 seconds for Heroku)
    res.json({
      success: true,
      jobId: jobId,
      message: 'Character creation started'
    });

    // Start async processing (don't await)
    setTimeout(async () => {
      try {
        io.emit('loadingStep', { step: 1, message: 'Generating character traits...', completed: false });
        const character = await characterService.createRandomCharacter();
        io.emit('loadingStep', { step: 1, message: 'Character traits generated ✓', completed: true });
        
        // Process character generation asynchronously
        await processCharacterGeneration(jobId, character, true);
        
        // Start character aging timer for new character
        startCharacterAging();
      } catch (error) {
        console.error('[Character Job] Random Character Creation Error:', error);
        
        if (activeJobs.has(jobId)) {
          const job = activeJobs.get(jobId);
          job.status = 'failed';
          job.error = error.message;
        }
        
        io.emit('characterError', { error: error.message });
      }
    }, 1000);
    
  } catch (error) {
    console.error('[Random Character Create] Error:', error);
    res.json({
      success: false,
      error: error.message
    });
  }
});

app.post('/character/generate', async (req, res) => {
  try {
    // Manual aging trigger (for admin use)
    let character = characterService.loadCharacter();
    if (!character) {
      return res.json({ success: false, error: 'No character found' });
    }

    // Check if character is deceased
    if (character.currentLifeStage === 'deceased' || character.age >= character.maxAge) {
      return res.json({ success: false, error: 'Character has completed their life journey' });
    }
    
    character = await characterService.ageCharacter();
    
    // Create unique job ID
    const jobId = Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    
    // Store job info
    activeJobs.set(jobId, {
      type: 'character_aging',
      status: 'processing',
      character: character,
      createdAt: Date.now()
    });

    console.log('[Character Job] Starting async character aging:', jobId);
    
    res.json({
      success: true,
      jobId: jobId,
      message: 'Character aging started',
      character: character
    });
    
    // Start async processing (don't await)
    setTimeout(async () => {
      try {
        io.emit('loadingStep', { step: 1, message: 'Aging character...', completed: false });
        io.emit('loadingStep', { step: 1, message: 'Character aged successfully', completed: true });
        
        // Process character generation asynchronously
        await processCharacterGeneration(jobId, character, false);
      } catch (error) {
        console.error('[Character Job] Manual Character Generation Error:', error);
        
        if (activeJobs.has(jobId)) {
          const job = activeJobs.get(jobId);
          job.status = 'failed';
          job.error = error.message;
        }
        
        io.emit('characterError', { error: error.message });
      }
    }, 1000);
    
  } catch (error) {
    console.error('[Manual Character Generate] Error:', error);
    res.json({
      success: false,
      error: error.message
    });
  }
});

// Job status endpoint for monitoring
app.get('/job-status/:jobId', (req, res) => {
  const { jobId } = req.params;
  const job = activeJobs.get(jobId);
  
  if (!job) {
    return res.json({
      success: false,
      error: 'Job not found'
    });
  }
  
  res.json({
    success: true,
    job: job
  });
});

app.post('/character/reset', async (req, res) => {
  try {
    const success = await characterService.resetCharacter();
    if (success) {
      // Stop character aging timer when character is reset
      if (characterTimer) {
        clearInterval(characterTimer);
        characterTimer = null;
      }
      
      // Broadcast reset to all clients
      io.emit('characterReset');
      
      res.json({
        success: true,
        message: 'Character reset successfully'
      });
    } else {
      res.json({
        success: false,
        error: 'Failed to reset character'
      });
    }
  } catch (error) {
    console.error('[Character Reset] Error:', error);
    res.json({
      success: false,
      error: error.message
    });
  }
});

const CONTRACT = process.env.CONTRACT;
const simulateSocket = false;
const startVal = 5000;
const stopVal = parseInt(process.env.BONDING_TARGET) || 70000;
let position = "up";

if (simulateSocket) {
  let currentValue = position === "down" ? stopVal : startVal;
  
  setInterval(() => {
    let percentageChange;
    if (position === "up") {
      percentageChange = -0.02 + Math.random() * 0.12;
    } else if (position === "down") {
      percentageChange = -0.10 + Math.random() * 0.12;
    } else {
      percentageChange = (Math.random() - 0.5) * 0.1;
    }
    
    currentValue = currentValue * (1 + percentageChange);
    if (currentValue < startVal) currentValue = startVal;
    if (currentValue > stopVal) currentValue = stopVal;
    
    if (position === "down" && currentValue <= startVal) {
      position = "up";
    } else if (position === "up" && currentValue >= stopVal) {
      position = "down";
    }
    
    const roundedValue = Math.round(currentValue);
    let marketcapValue = roundedValue;
    
    birdEmitter.emit("marketcap", {
      value: marketcapValue,
      price: 0,
      timestamp: Date.now()
    });
    
    birdEmitter.emit("connectionStatus", true);
  }, 1000);
} else {
  console.log("Using Birdeye socket connection");
  connectToBird();
}

const connectedClients = new Set();
const streamClients = new Set(); // Track clients with ?stream query
let characterTimer = null;

// In-memory job queue for async character generation (Heroku compatibility)
const activeJobs = new Map();

// Async character generation function (Heroku-compatible)
async function processCharacterGeneration(jobId, character, isNewCharacter = false) {
  try {
    console.log(`[Character Job] Starting async generation for job: ${jobId}`);
    
    // Update job status
    if (activeJobs.has(jobId)) {
      activeJobs.get(jobId).status = 'generating';
    }

    const result = await characterService.generateCharacterContent(character, io);
    
    if (result) {
      console.log(`[Character Job] Job completed successfully: ${jobId}`);
      
      // Update job with result
      if (activeJobs.has(jobId)) {
        const job = activeJobs.get(jobId);
        job.status = 'completed';
        job.result = result;
        job.completedAt = Date.now();
      }

      // Broadcast to all connected clients
      if (isNewCharacter) {
        io.emit('characterCreated', result);
      } else {
        io.emit('characterUpdated', result);
      }
    }
    
  } catch (error) {
    console.error(`[Character Job] Job failed: ${jobId}`, error);
    
    if (activeJobs.has(jobId)) {
      const job = activeJobs.get(jobId);
      job.status = 'failed';
      job.error = error.message;
      job.completedAt = Date.now();
    }
    
    // Broadcast failure
    io.emit('characterError', { error: error.message });
  }
  
  // Clean up old jobs after 10 minutes
  setTimeout(() => {
    activeJobs.delete(jobId);
  }, 600000);
}

// Character aging scheduler
function startCharacterAging() {
  if (characterTimer) {
    clearInterval(characterTimer);
  }

  characterTimer = setInterval(async () => {
    try {
      // Only run aging if there are stream clients connected
      if (streamClients.size === 0) {
        return; // No stream clients, skip aging
      }

      const character = await characterService.loadCharacter();
      if (!character) return;

      // Check if character is deceased or max age
      if (character.currentLifeStage === 'deceased' || character.age >= character.maxAge) {
        console.log(`Character aging stopped - ${character.name} has completed their journey`);
        clearInterval(characterTimer);
        characterTimer = null;
        return;
      }

      // Check if it's time to age the character
      const timeUntilNext = characterService.getTimeUntilNextUpdate(character);
      if (timeUntilNext <= 0) {
        console.log(`Aging ${character.name} from age ${character.age} to ${character.age + 1} (${streamClients.size} stream clients)`);
        
        // Age the character
        const agedCharacter = await characterService.ageCharacter();
        
        // Broadcast aging start to all clients
        io.emit('characterAging', { character: agedCharacter });
        
        // Generate new content
        const result = await characterService.generateCharacterContent(agedCharacter, io);
        if (result) {
          io.emit('characterUpdated', result);
        }
      } else {
        // Broadcast time remaining to all clients
        io.emit('characterTimer', { 
          timeRemaining: timeUntilNext,
          character: character
        });
      }
    } catch (error) {
      console.error('Character aging scheduler error:', error);
    }
  }, 5000); // Check every 5 seconds
}

io.on("connection", (socket) => {
  if (!connectedClients.has(socket.id)) {
    connectedClients.add(socket.id);
    console.log("Client connected:", socket.id);
  }
  
  // Check if client has stream query parameter
  socket.on('registerStream', () => {
    streamClients.add(socket.id);
    console.log("Stream client registered:", socket.id, `(${streamClients.size} total stream clients)`);
  });
  
  socket.on("disconnect", () => {
    connectedClients.delete(socket.id);
    streamClients.delete(socket.id);
    console.log("Client disconnected:", socket.id, `(${streamClients.size} stream clients remaining)`);
  });
});

initSocketServer(io);

// Start character aging system
startCharacterAging();

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Using simulation mode: ${simulateSocket}`);
});
