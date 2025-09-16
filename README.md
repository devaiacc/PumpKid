# 🚀 PumpKid - Real-Time Digital Human Evolution Platform

<div align="center">
  <img src="https://www.pumpkid.net/images/logo.jpg" alt="PumpKid Logo" width="200" height="200" style="border-radius: 20px;">
</div>

[![Live Demo](https://img.shields.io/badge/Live%20Demo-PumpKid-00f5ff?style=for-the-badge&logo=heroku)](https://www.pumpkid.net/)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-black?style=for-the-badge&logo=github)](https://github.com/devaiacc/PumpKid)
[![Twitter](https://img.shields.io/badge/Developer-@aihunter__-1DA1F2?style=for-the-badge&logo=twitter)](https://x.com/aihunter_)

> Watch a digital human grow and evolve in real-time with AI-generated content, from newborn to 70 years old over 7 days.

## 🎯 **Overview**

PumpKid is an innovative real-time digital human evolution platform that simulates a complete human life cycle using advanced AI technologies. Each character develops unique personalities, experiences life events, and tells their story through AI-generated visuals, narratives, and voice synthesis.

### ✨ **Key Features**

- 🤖 **AI-Powered Evolution**: GPT-4, Stability AI, and ElevenLabs integration
- 🔥 **Firebase Backend**: Firestore database and Storage for scalability
- ⚡ **Real-Time Updates**: Socket.IO for live character evolution
- 📱 **Responsive Design**: Works perfectly on desktop and mobile
- 🎨 **Visual Storytelling**: AI-generated images for each life stage
- 🎵 **Voice Narration**: AI voice synthesis for character stories
- 📊 **Market Integration**: Solana blockchain and Birdeye API integration
- 🎭 **Rich Life Events**: 60+ unique life events with visual contexts

## 🎮 **Live Demo**

### 🌐 **Access Links**
- **Main Stream**: `https://www.pumpkid.net/`
- **Character History**: `https://www.pumpkid.net/history.html`
- **Admin Panel**: `https://www.pumpkid.net/admin?key=YOUR_ADMIN_KEY`

## 🏗️ **Architecture**

### 🔧 **Tech Stack**
- **Backend**: Node.js + Express
- **Real-Time**: Socket.IO WebSocket connections
- **Database**: Firebase Firestore
- **Storage**: Firebase Storage (images & audio)
- **AI Services**: OpenAI GPT-4, Stability AI, ElevenLabs
- **Blockchain**: Solana integration via Birdeye API
- **Deployment**: Heroku

### 📊 **System Architecture**
```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   Backend       │    │   AI Services   │
│                 │    │                 │    │                 │
│ • React-like UI │◄──►│ • Express API   │◄──►│ • OpenAI GPT-4  │
│ • Socket.IO     │    │ • Socket.IO     │    │ • Stability AI  │
│ • Responsive    │    │ • Firebase      │    │ • ElevenLabs    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         │              ┌─────────────────┐              │
         └──────────────►│   Firebase      │◄─────────────┘
                        │                 │
                        │ • Firestore DB  │
                        │ • Storage       │
                        │ • Authentication│
                        └─────────────────┘
```

## ⚡ **Evolution System**

### 📅 **Time Mechanics**
- **Development Cycle**: 7 days = 70 years of life
- **Evolution Frequency**: Every 12 minutes = 1 month of life
- **Total Evolutions**: 840 months (70 years × 12 months)
- **Life Stages**: Newborn → Toddler → Child → Kid → Teenager → Adult → Elderly

### 🎭 **Life Events System**
Characters experience age-appropriate life events:

#### 👶 **Early Life (0-5 years)**
- First steps, first words, playground adventures
- Birthday parties, zoo visits, family picnics
- Learning to ride bikes, making friends

#### 🎒 **School Years (6-17 years)**
- Starting school, winning competitions, getting pets
- First crushes, joining clubs, part-time jobs
- Prom nights, graduation, driving license

#### 🎓 **Young Adult (18-30 years)**
- College, career start, relationships
- Travel adventures, investments, engagements
- Professional growth, apartment upgrades

#### 💼 **Adulthood (31-50 years)**
- Marriage, house purchase, children
- Career changes, business ventures, family vacations
- Community leadership, skill teaching

#### 🌅 **Later Life (51-70 years)**
- Grandparenthood, mentorship, legacy projects
- Retirement, volunteer work, family gatherings
- Life reflection, bucket list completion

## 🤖 **AI Integration**

### 🎨 **Content Generation Pipeline**
1. **Character Creation**: GPT-4 generates personality and traits
2. **Image Generation**: Stability AI creates photorealistic portraits
3. **Story Narration**: GPT-4 writes age-appropriate life stories
4. **Voice Synthesis**: ElevenLabs converts stories to speech
5. **Visual Context**: Life events influence image prompts

### 🎯 **AI Services**
- **OpenAI GPT-4**: Character personalities, life stories, image prompts
- **Stability AI Ultra**: Photorealistic human portraits
- **ElevenLabs**: Multilingual voice synthesis with emotional context

## 🔥 **Firebase Integration**

### 📊 **Database Structure**
```javascript
// Firestore Collections
characters: {
  current: {
    name: "Character Name",
    age: 156, // months
    maxAge: 840, // months (70 years)
    personality: "AI-generated personality",
    storyHistory: [...], // Complete life journey
    lifeEvents: [...], // Major life milestones
    currentImage: "Firebase Storage URL",
    currentAudio: "Firebase Storage URL"
  }
}

character_history: [
  // Historical snapshots for analytics
]
```

### 💾 **Storage Structure**
```
Firebase Storage:
├── images/
│   ├── story_key_age_0y_0m.jpeg  (newborn)
│   ├── story_key_age_0y_6m.jpeg  (6 months)
│   ├── story_key_age_1y_0m.jpeg  (1 year)
│   └── ...
└── audio/
    ├── story_key_age_0y_0m.mp3
    ├── story_key_age_0y_6m.mp3
    └── ...
```

## 🚀 **Quick Start**

### 📋 **Prerequisites**
- Node.js 18.x
- Firebase project with Firestore and Storage
- API keys for OpenAI, Stability AI, ElevenLabs
- Birdeye API key for market data

### ⚙️ **Installation**

1. **Clone the repository**
```bash
git clone https://github.com/devaiacc/PumpKid.git
cd PumpKid
```

2. **Install dependencies**
```bash
npm install
```

3. **Environment setup**
```bash
# Create .env file with your API keys
OPENAI_API_KEY=your_openai_key
STABILITY_API_KEY=your_stability_key
VOICE_API_KEY=your_elevenlabs_key
VOICE_ID=your_elevenlabs_voice_id

# Firebase configuration
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_storage_bucket

# Market data
CONTRACT=your_solana_contract
BIRDEYE_API=your_birdeye_key
CHAIN=solana

# Character settings
PERSON_AGE_INTERVAL=1    # minutes per month (1 for testing, 12 for production)
PERSON_MAX_AGE=840       # months (70 years)

# Admin access
ADMIN_KEY=your_secure_admin_key
```

4. **Firebase setup**
```bash
# Add your Firebase service account JSON to fb/ directory
# File: fb/your-project-firebase-adminsdk.json
```

5. **Start development**
```bash
npm run dev
```

### 🌐 **Access Points**
- **Main Stream**: `http://localhost:3000`
- **Stream Control**: `http://localhost:3000?stream` (for evolution triggers)
- **Admin Panel**: `http://localhost:3000/admin?key=YOUR_ADMIN_KEY`
- **Character History**: `http://localhost:3000/history.html`

## 🔧 **Configuration**

### ⏰ **Time Settings**
```javascript
// For 7 days = 70 years
PERSON_AGE_INTERVAL=12   // 12 minutes = 1 month
PERSON_MAX_AGE=840       // 840 months = 70 years

// For testing (faster)
PERSON_AGE_INTERVAL=1    // 1 minute = 1 month
```

### 🎭 **Character Customization**
- Personality traits generated by GPT-4
- Physical appearance (hair, eyes, gender)
- Age-appropriate life events
- Visual context for image generation

## 🎨 **Features Deep Dive**

### 🖼️ **Visual Evolution**
- **Newborn**: Tiny, delicate baby portraits
- **Baby (1-12 months)**: Monthly development progression
- **Child**: Age-appropriate clothing and settings
- **Adult**: Professional and life-context imagery
- **Elderly**: Wisdom and experience reflected in portraits

### 📖 **Story Generation**
- **Narrative Style**: Documentary narrator approach
- **Age Adaptation**: Content appropriate for each life stage
- **Context Awareness**: References previous events and personality
- **Emotional Depth**: Connects viewers to character journey

### 🎵 **Voice Synthesis**
- **Multilingual Support**: ElevenLabs v2 model
- **Emotional Context**: Matches story tone and character age
- **Continuous Playback**: Auto-playing character narration
- **High Quality**: Professional voice synthesis

## 🛡️ **Security & Protection**

### 🔒 **Stream Protection**
- Only clients with `?stream` query can trigger evolutions
- Prevents duplicate content generation
- Protects against unauthorized evolution triggers

### 🔐 **API Security**
- All API keys stored as environment variables
- Firebase service account secured with base64 encoding
- No sensitive data exposed to client-side
- Gitignore protection for local development files

## 📱 **Responsive Design**

### 🖥️ **Desktop Layout**
- **Header**: 10vh with navigation and branding
- **Content**: 80vh with character card and information
- **Footer**: 10vh with market data and bonding progress

### 📱 **Mobile Optimization**
- Adaptive layout with natural content flow
- Optimized font sizes and spacing
- Touch-friendly navigation
- Efficient use of screen real estate

## 🔗 **API Endpoints**

### 👤 **Character Management**
```javascript
GET    /character              // Get current character
POST   /character/create       // Create custom character
POST   /character/create-random // Create random character
POST   /character/generate     // Trigger manual evolution
POST   /character/reset        // Reset character (admin only)
```

### 📊 **Data & Analytics**
```javascript
GET    /config                 // App configuration
GET    /token-overview         // Market data
GET    /job-status/:jobId      // Evolution job status
```

### 🔧 **Admin Interface**
```javascript
GET    /admin?key=admin_key    // Admin panel access
```

## 🌐 **Deployment**

### 🚀 **Heroku Deployment**
```bash
# Create Heroku app
heroku create your-app-name

# Set environment variables
heroku config:set OPENAI_API_KEY=your_key
heroku config:set STABILITY_API_KEY=your_key
heroku config:set VOICE_API_KEY=your_key
heroku config:set FIREBASE_SERVICE_ACCOUNT_BASE64=your_base64_json

# Deploy
git push heroku main
```

### 🔧 **Environment Variables**
Required for Heroku deployment:
- `OPENAI_API_KEY`: OpenAI API access
- `STABILITY_API_KEY`: Stability AI access  
- `VOICE_API_KEY`: ElevenLabs access
- `FIREBASE_SERVICE_ACCOUNT_BASE64`: Firebase admin SDK (base64 encoded)
- `PERSON_AGE_INTERVAL`: Evolution frequency (12 for production)
- `PERSON_MAX_AGE`: Maximum age in months (840)

## 📈 **Performance & Scalability**

### ⚡ **Optimization Features**
- **Async Processing**: Non-blocking character generation
- **Job Queue System**: Heroku-compatible async operations
- **Error Handling**: Comprehensive retry mechanisms
- **Memory Management**: Efficient story history handling
- **Rate Limiting**: Prevents API overuse

### 📊 **Monitoring**
- Real-time client connection tracking
- Evolution process logging
- Error tracking and reporting
- Performance metrics for AI generation

## 🎮 **Usage Examples**

### 👤 **Creating a Character**
```javascript
// Random character
fetch('/character/create-random', { method: 'POST' })

// Custom character
fetch('/character/create', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: "John Doe",
    age: 0,
    gender: "male",
    hairColor: "brown",
    eyeColor: "blue",
    personality: "Curious and adventurous..."
  })
})
```

### 📡 **Real-Time Updates**
```javascript
// Socket.IO events
socket.on('characterCreated', (result) => {
  // New character created
});

socket.on('characterUpdated', (result) => {
  // Character evolved to next month
});

socket.on('characterTimer', (data) => {
  // Time remaining until next evolution
});
```

## 🔄 **Development Workflow**

### 🧪 **Testing**
```bash
# Local development (fast evolution)
PERSON_AGE_INTERVAL=1  # 1 minute = 1 month

# Production timing
PERSON_AGE_INTERVAL=12 # 12 minutes = 1 month
```

### 🎨 **Customization**
- Modify life events in `services/characterService.js`
- Adjust AI prompts in `services/aiServices.js`
- Customize UI in `public/` directory
- Configure market integration in `birdClient.js`

## 📚 **File Structure**

```
PumpKid/
├── 📁 public/                 # Frontend files
│   ├── index.html            # Main stream page
│   ├── admin.html            # Admin panel
│   ├── history.html          # Character history
│   └── images/               # Static assets
├── 📁 services/              # Core services
│   ├── aiServices.js         # AI integration
│   ├── characterService.js   # Character logic
│   └── firebaseService.js    # Database operations
├── 📁 fb/                    # Firebase credentials (gitignored)
├── index.js                  # Main server
├── socketServer.js           # WebSocket handling
├── birdClient.js            # Market data integration
└── package.json             # Project configuration
```

## 🎯 **Character Life Cycle**

### 📊 **Age Progression**
| Stage | Age Range | Duration | Key Events |
|-------|-----------|----------|------------|
| 👶 Newborn | 0 months | 1 evolution | Birth, first moments |
| 🍼 Baby | 1-12 months | 12 evolutions | First steps, first words |
| 🧸 Toddler | 1-2 years | 12 evolutions | Playground, family time |
| 👦 Child | 3-5 years | 36 evolutions | Friends, toys, learning |
| 🎒 Kid | 6-12 years | 84 evolutions | School, pets, hobbies |
| 🎓 Teenager | 13-17 years | 60 evolutions | First love, jobs, graduation |
| 💼 Young Adult | 18-30 years | 156 evolutions | College, career, relationships |
| 👨‍💼 Adult | 31-50 years | 240 evolutions | Marriage, family, career growth |
| 🧓 Senior | 51-70 years | 240 evolutions | Grandchildren, retirement, legacy |

### 🎨 **Visual Context System**
Each life event includes visual descriptions that influence AI image generation:
- **Birthday party**: "child blowing out birthday candles with friends"
- **Wedding**: "wedding ceremony with bride and groom"
- **Graduation**: "graduate in cap and gown at ceremony"
- **Retirement**: "person celebrating retirement"

## 🔧 **API Documentation**

### 🎮 **Character API**

#### Create Random Character
```http
POST /character/create-random
Content-Type: application/json

Response:
{
  "success": true,
  "jobId": "unique_job_id",
  "message": "Character creation started"
}
```

#### Get Character Status
```http
GET /character

Response:
{
  "success": true,
  "character": {
    "name": "John Doe",
    "age": 156, // months
    "maxAge": 840,
    "currentLifeStage": "adult",
    "personality": "...",
    "storyHistory": [...],
    "lifeEvents": [...]
  },
  "timeUntilNext": 45 // seconds
}
```

### 📊 **Market API**

#### Token Overview
```http
GET /token-overview

Response:
{
  "success": true,
  "marketcap": 50000,
  "price": 0.05,
  "symbol": "PUMP",
  "name": "PumpKid"
}
```

## 🎨 **Customization Guide**

### 🎭 **Adding Life Events**
```javascript
// In services/characterService.js
events.push({
  type: 'custom_event',
  description: 'had an amazing experience',
  visual: 'person enjoying custom activity'
});
```

### 🖼️ **Modifying Image Prompts**
```javascript
// In services/aiServices.js
const prompt = `Create a detailed Stable Diffusion prompt for:
Subject: ${ageDescription}, ${characterData.gender}
Context: ${visualContext}
Style: photorealistic, professional photography`;
```

### 🎵 **Voice Customization**
```javascript
// In services/aiServices.js
const data = {
  text: text,
  model_id: "eleven_multilingual_v2",
  voice_settings: {
    stability: 0.5,
    similarity_boost: 0.8,
    style: 0.0
  }
};
```

## 🔒 **Security Best Practices**

### 🛡️ **Environment Security**
- All API keys stored as environment variables
- Firebase service account secured with base64 encoding
- Sensitive files excluded from git repository
- Admin access protected with secure keys

### 🚫 **Access Control**
- Stream protection prevents unauthorized evolution triggers
- Admin panel requires authentication
- Client-side security for sensitive operations

## 📊 **Monitoring & Analytics**

### 📈 **Real-Time Metrics**
- Active client connections
- Stream client tracking
- Evolution success rates
- AI generation performance

### 🔍 **Logging System**
- Character evolution events
- AI generation timings
- Error tracking and reporting
- Client connection monitoring

## 🤝 **Contributing**

### 🔧 **Development Setup**
1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Make changes and test thoroughly
4. Commit: `git commit -m 'Add amazing feature'`
5. Push: `git push origin feature/amazing-feature`
6. Open Pull Request

### 📝 **Code Standards**
- English-only code and comments
- Comprehensive error handling
- Responsive design principles
- Performance optimization
- Security best practices

## 📄 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👨‍💻 **Developer**

**AI Hunter** - [@aihunter_](https://x.com/aihunter_)

## 🙏 **Acknowledgments**

- **OpenAI** for GPT-4 language model
- **Stability AI** for image generation
- **ElevenLabs** for voice synthesis
- **Firebase** for backend infrastructure
- **Heroku** for deployment platform
- **Birdeye** for Solana market data

---

## 🎯 **Project Stats**

- **Total Lines of Code**: 5,000+
- **AI Integrations**: 3 (OpenAI, Stability AI, ElevenLabs)
- **Life Events**: 60+ unique events
- **Evolution Stages**: 840 months
- **Real-Time Features**: Socket.IO WebSocket
- **Database**: Firebase Firestore + Storage
- **Deployment**: Heroku with environment variables

---

### 🔗 **Links**
- **Live Demo**: `https://www.pumpkid.net/`
- **Repository**: [GitHub - PumpKid](https://github.com/devaiacc/PumpKid)
- **Developer**: [AI Hunter](https://x.com/aihunter_)

**Made with ❤️ and AI by AI Hunter**
