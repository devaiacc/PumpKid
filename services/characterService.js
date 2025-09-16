const fs = require('fs');
const path = require('path');
const aiServices = require('./aiServices');
const firebaseService = require('./firebaseService');

class CharacterService {
    constructor() {
        this.dataPath = path.join(__dirname, '../data/character.json');
        this.ensureDataDirectory();
        this.isGenerating = false; // Lock to prevent duplicate generation
        this.useFirebase = true; // Use Firebase by default
    }

    generateUniqueKey() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
    }

    ensureDataDirectory() {
        const dataDir = path.join(__dirname, '../data');
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
    }

    async loadCharacter() {
        try {
            if (this.useFirebase) {
                const character = await firebaseService.loadCharacter();
                if (character) {
                    // Ensure backward compatibility with old character format
                    if (!character.storyHistory) character.storyHistory = [];
                    if (!character.lifeEvents) character.lifeEvents = [];
                    if (!character.currentLifeStage) {
                        if (character.age === 0) character.currentLifeStage = 'newborn';
                        else if (character.age <= 2) character.currentLifeStage = 'toddler';
                        else if (character.age <= 5) character.currentLifeStage = 'child';
                        else if (character.age <= 12) character.currentLifeStage = 'kid';
                        else if (character.age <= 17) character.currentLifeStage = 'teenager';
                        else character.currentLifeStage = 'adult';
                    }
                    
                    // Fill missing early stories for Firebase characters too
                    await this.fillMissingEarlyStories(character);
                    
                    return character;
                }
                return null;
            } else {
                // Fallback to local file system
                if (fs.existsSync(this.dataPath)) {
                    const data = fs.readFileSync(this.dataPath, 'utf8');
                    const character = JSON.parse(data);
                    
                    if (!character.name || character.age === undefined) {
                        console.warn('Invalid character data found, removing...');
                        fs.unlinkSync(this.dataPath);
                        return null;
                    }
                    
                    // Ensure backward compatibility with old character format
                    if (!character.storyHistory) character.storyHistory = [];
                    if (!character.lifeEvents) character.lifeEvents = [];
                    if (!character.currentLifeStage) {
                        if (character.age === 0) character.currentLifeStage = 'newborn';
                        else if (character.age <= 2) character.currentLifeStage = 'toddler';
                        else if (character.age <= 5) character.currentLifeStage = 'child';
                        else if (character.age <= 12) character.currentLifeStage = 'kid';
                        else if (character.age <= 17) character.currentLifeStage = 'teenager';
                        else character.currentLifeStage = 'adult';
                    }

                    // Fill missing early stories for existing characters
                    await this.fillMissingEarlyStories(character);
                    
                    return character;
                }
            }
        } catch (error) {
            console.error('Error loading character:', error);
            if (!this.useFirebase && fs.existsSync(this.dataPath)) {
                try {
                    fs.unlinkSync(this.dataPath);
                } catch (unlinkError) {
                    console.error('Error removing corrupted character file:', unlinkError);
                }
            }
        }
        return null;
    }

    async saveCharacter(characterData) {
        try {
            if (this.useFirebase) {
                await firebaseService.saveCharacter(characterData);
            } else {
                // Fallback to local file system
                fs.writeFileSync(this.dataPath, JSON.stringify(characterData, null, 2));
            }
        } catch (error) {
            console.error('Error saving character:', error);
            throw error;
        }
    }

    async createRandomCharacter() {
        try {
            const characterData = await aiServices.generateRandomCharacter();
            
            const character = {
                name: characterData.name,
                age: 0,
                gender: characterData.gender,
                hairColor: characterData.hairColor,
                eyeColor: characterData.eyeColor,
                personality: characterData.personality,
                createdAt: new Date().toISOString(),
                lastUpdate: new Date().toISOString(),
                currentImage: null,
                currentQuote: null,
                currentAudio: null,
                maxAge: parseInt(process.env.PERSON_MAX_AGE) || 20,
                ageInterval: parseInt(process.env.PERSON_AGE_INTERVAL) || 1,
                storyHistory: [],
                lifeEvents: [],
                currentLifeStage: 'newborn'
            };

            // Add initial story entry for newborn
            const initialStoryKey = this.generateUniqueKey();
            character.storyHistory.push({
                key: initialStoryKey,
                age: 0,
                story: `Meet ${character.name}, a precious newborn with ${character.hairColor} hair and ${character.eyeColor} eyes, just beginning their digital journey in this world.`,
                image: null, // Will be filled when first content is generated
                timestamp: new Date().toISOString(),
                lifeStage: 'newborn',
                recentEvents: []
            });

            await this.saveCharacter(character);
            return character;
        } catch (error) {
            console.error('Error creating random character:', error);
            throw error;
        }
    }

    async createCharacter(characterInput) {
        try {
            const character = {
                name: characterInput.name,
                age: characterInput.age,
                gender: characterInput.gender,
                hairColor: characterInput.hairColor,
                eyeColor: characterInput.eyeColor,
                personality: characterInput.personality,
                createdAt: new Date().toISOString(),
                lastUpdate: new Date().toISOString(),
                currentImage: null,
                currentQuote: null,
                currentAudio: null,
                maxAge: parseInt(process.env.PERSON_MAX_AGE) || 20,
                ageInterval: parseInt(process.env.PERSON_AGE_INTERVAL) || 1
            };

            await this.saveCharacter(character);
            return character;
        } catch (error) {
            console.error('Error creating character:', error);
            throw error;
        }
    }

    async ageCharacter() {
        try {
            const character = await this.loadCharacter();
            if (!character) {
                throw new Error('No character found');
            }

            if (character.age >= character.maxAge) {
                // Character has reached maximum age - stop aging
                console.log(`${character.name} has reached maximum age (${character.maxAge}). Life cycle complete.`);
                return character; // Don't age further
            } else {
                character.age += character.ageInterval;
                
                // Check if character just reached max age
                if (character.age >= character.maxAge) {
                    character.age = character.maxAge; // Cap at max age
                    character.currentLifeStage = 'deceased';
                    
                    // Add death event
                    const maxYears = Math.floor(character.maxAge / 12);
                    character.lifeEvents.push({
                        type: 'death',
                        description: `passed away peacefully at age ${maxYears}`,
                        age: character.maxAge,
                        timestamp: new Date().toISOString()
                    });
                    
                    console.log(`${character.name} has passed away at age ${maxYears} years (${character.maxAge} months)`);
                } else {
                    // Update life stage and potentially add life events
                    this.updateLifeStage(character);
                    this.generateRandomLifeEvent(character);
                }
            }

            character.lastUpdate = new Date().toISOString();
            await this.saveCharacter(character);
            return character;
        } catch (error) {
            console.error('Error aging character:', error);
            throw error;
        }
    }

    updateLifeStage(character) {
        const age = character.age;
        let newStage = character.currentLifeStage;

        if (age === 0) {
            newStage = 'newborn';
        } else if (age <= 2) {
            newStage = 'toddler';
        } else if (age <= 5) {
            newStage = 'child';
        } else if (age <= 12) {
            newStage = 'kid';
        } else if (age <= 17) {
            newStage = 'teenager';
        } else {
            newStage = 'adult';
        }

        if (newStage !== character.currentLifeStage) {
            character.currentLifeStage = newStage;
            // Add life stage transition as an event
            character.lifeEvents.push({
                type: 'life_stage_change',
                description: `Transitioned to ${newStage} stage`,
                age: age,
                timestamp: new Date().toISOString()
            });
        }
    }

    generateRandomLifeEvent(character) {
        const years = this.getYearsFromMonths(character.age);
        
        // Don't generate events for very young babies
        if (years < 1) return;

        // 40% chance of generating a life event each month update
        if (Math.random() > 0.4) return;

        const possibleEvents = this.getLifeEventsForAge(character.age, character.gender);
        if (possibleEvents.length === 0) return;

        const randomEvent = possibleEvents[Math.floor(Math.random() * possibleEvents.length)];
        
        // Check if this type of event already happened recently
        const recentEvents = character.lifeEvents.filter(e => e.type === randomEvent.type);
        if (recentEvents.length > 0) return;

        character.lifeEvents.push({
            ...randomEvent,
            age: character.age,
            timestamp: new Date().toISOString()
        });
    }

    getLifeEventsForAge(ageInMonths, gender) {
        const events = [];
        const years = this.getYearsFromMonths(ageInMonths);

        if (years >= 1 && years <= 2) {
            events.push(
                { type: 'first_steps', description: 'took their first steps', visual: 'baby taking first steps with parents watching' },
                { type: 'first_words', description: 'said their first words', visual: 'baby saying first words to excited parents' },
                { type: 'playground_fun', description: 'had fun at the playground', visual: 'toddler playing on playground equipment' },
                { type: 'family_picnic', description: 'enjoyed a family picnic in the park', visual: 'family having picnic with toddler' }
            );
        } else if (years >= 3 && years <= 5) {
            events.push(
                { type: 'first_friend', description: 'made their first best friend', visual: 'two children playing together happily' },
                { type: 'lost_toy', description: 'lost their favorite toy and learned about loss', visual: 'child looking sad about lost toy' },
                { type: 'learned_bike', description: 'learned to ride a bike', visual: 'child riding bike with training wheels' },
                { type: 'birthday_party', description: 'had an amazing birthday party', visual: 'child blowing out birthday candles with friends' },
                { type: 'zoo_visit', description: 'visited the zoo and saw amazing animals', visual: 'child excited at zoo looking at animals' },
                { type: 'sick_day', description: 'stayed home sick but got better', visual: 'child resting in bed with caring parent' }
            );
        } else if (years >= 6 && years <= 12) {
            events.push(
                { type: 'school_start', description: 'started elementary school', visual: 'child with backpack on first day of school' },
                { type: 'won_competition', description: 'won a school competition', visual: 'child holding trophy or award at school' },
                { type: 'moved_house', description: 'moved to a new neighborhood', visual: 'child in front of new house with moving boxes' },
                { type: 'got_pet', description: 'got their first pet', visual: 'child happily playing with new pet' },
                { type: 'learned_instrument', description: 'started learning a musical instrument', visual: 'child practicing musical instrument' },
                { type: 'sleepover', description: 'had their first sleepover with friends', visual: 'children having fun at sleepover party' },
                { type: 'camping_trip', description: 'went on a family camping trip', visual: 'family camping with child by campfire' },
                { type: 'lost_tooth', description: 'lost their first tooth', visual: 'child smiling showing missing tooth' },
                { type: 'school_play', description: 'performed in a school play', visual: 'child in costume on school stage' }
            );
        } else if (years >= 13 && years <= 17) {
            events.push(
                { type: 'first_crush', description: 'experienced their first crush', visual: 'teenager looking shy and happy' },
                { type: 'joined_club', description: 'joined a school club or sports team', visual: 'teenager in team uniform or club activity' },
                { type: 'part_time_job', description: 'got their first part-time job', visual: 'teenager working at first job' },
                { type: 'driver_license', description: 'got their driver\'s license', visual: 'teenager holding driver license proudly' },
                { type: 'graduation', description: 'graduated from high school', visual: 'teenager in graduation cap and gown' },
                { type: 'prom_night', description: 'attended prom with friends', visual: 'teenager dressed up for prom' },
                { type: 'summer_job', description: 'worked a summer job', visual: 'teenager working summer job' },
                { type: 'friend_drama', description: 'navigated teenage friend drama', visual: 'teenager talking with friends' },
                { type: 'hobby_passion', description: 'discovered a passionate hobby', visual: 'teenager engaged in new hobby' }
            );
        } else if (years >= 18 && years <= 22) {
            events.push(
                { type: 'college_start', description: 'started college', visual: 'young adult on college campus with books' },
                { type: 'first_job', description: 'landed their first part-time job', visual: 'young adult at work in uniform' },
                { type: 'moved_out', description: 'moved out of their parents house', visual: 'young adult with boxes in new apartment' },
                { type: 'relationship', description: 'entered their first serious relationship', visual: 'young couple on romantic date' },
                { type: 'spring_break', description: 'went on spring break with friends', visual: 'young adults having fun on vacation' },
                { type: 'study_abroad', description: 'studied abroad for a semester', visual: 'young adult exploring foreign city' },
                { type: 'internship', description: 'completed an important internship', visual: 'young adult in professional office setting' }
            );
        } else if (years >= 23 && years <= 30) {
            events.push(
                { type: 'graduation_college', description: 'graduated from college', visual: 'graduate in cap and gown at ceremony' },
                { type: 'first_career_job', description: 'started their professional career', visual: 'professional at desk in office' },
                { type: 'engagement', description: 'got engaged to their partner', visual: 'couple celebrating engagement' },
                { type: 'travel_adventure', description: 'went on a life-changing travel adventure', visual: 'traveler at famous landmark' },
                { type: 'apartment_upgrade', description: 'moved to a better apartment', visual: 'young professional in nice apartment' },
                { type: 'marathon', description: 'completed their first marathon', visual: 'runner crossing finish line' },
                { type: 'cooking_class', description: 'took a cooking class and loved it', visual: 'person cooking in kitchen class' },
                { type: 'investment', description: 'made their first investment', visual: 'young professional reviewing financial documents' }
            );
        } else if (years >= 31 && years <= 40) {
            events.push(
                { type: 'marriage', description: 'got married in a beautiful ceremony', visual: 'wedding ceremony with bride and groom' },
                { type: 'promotion', description: 'received a major promotion at work', visual: 'professional celebrating promotion in office' },
                { type: 'house_purchase', description: 'bought their first house', visual: 'couple holding house keys in front of new home' },
                { type: 'first_child', description: 'welcomed their first child', visual: 'new parents holding baby' },
                { type: 'family_vacation', description: 'took an amazing family vacation', visual: 'family enjoying vacation together' },
                { type: 'career_change', description: 'made a successful career change', visual: 'professional in new work environment' },
                { type: 'home_renovation', description: 'renovated their home', visual: 'person working on home improvement project' },
                { type: 'health_scare', description: 'overcame a health challenge', visual: 'person looking relieved at doctor office' }
            );
        } else if (years >= 41 && years <= 50) {
            events.push(
                { type: 'family_expansion', description: 'welcomed another family member', visual: 'growing family portrait' },
                { type: 'business_venture', description: 'started their own business', visual: 'entrepreneur in their new business' },
                { type: 'community_leadership', description: 'took on a community leadership role', visual: 'person speaking at community meeting' },
                { type: 'skill_teaching', description: 'began teaching their expertise to others', visual: 'person teaching or mentoring others' },
                { type: 'midlife_adventure', description: 'went on a midlife adventure trip', visual: 'mature adult on exciting adventure' },
                { type: 'investment_success', description: 'had a successful investment', visual: 'person celebrating financial success' },
                { type: 'parent_care', description: 'helped care for aging parents', visual: 'adult child caring for elderly parent' },
                { type: 'hobby_mastery', description: 'mastered a long-time hobby', visual: 'person excelling at their hobby' }
            );
        } else if (years >= 51 && years <= 60) {
            events.push(
                { type: 'grandparent_joy', description: 'became a grandparent', visual: 'grandparent holding grandchild' },
                { type: 'mentorship', description: 'became a mentor to younger professionals', visual: 'experienced professional mentoring younger person' },
                { type: 'legacy_project', description: 'started working on their legacy project', visual: 'mature adult working on meaningful project' },
                { type: 'travel_milestone', description: 'visited their dream destination', visual: 'mature traveler at dream location' },
                { type: 'wisdom_sharing', description: 'began sharing life wisdom through writing', visual: 'person writing or sharing stories' },
                { type: 'health_focus', description: 'focused on health and wellness', visual: 'mature adult exercising or being healthy' }
            );
        } else if (years >= 61) {
            events.push(
                { type: 'retirement', description: 'retired from their career', visual: 'person celebrating retirement' },
                { type: 'volunteer_work', description: 'started meaningful volunteer work', visual: 'retired person volunteering' },
                { type: 'family_gatherings', description: 'hosted beautiful family gatherings', visual: 'large family gathering with elderly person' },
                { type: 'life_reflection', description: 'reflected on their life journey', visual: 'elderly person looking peaceful and wise' },
                { type: 'grandchildren_time', description: 'spent precious time with grandchildren', visual: 'grandparent playing with grandchildren' },
                { type: 'bucket_list', description: 'completed something from their bucket list', visual: 'elderly person achieving life goal' }
            );
        }

        return events;
    }

    async generateImageAsync(imagePrompt, imageJobId, character, io, ageLabel) {
        const storyKey = imageJobId.replace('img_', '').split('_')[0];
        
        try {
            const startTime = Date.now();
            
            // Generate image
            const imageBuffer = await aiServices.generateImage(imagePrompt);
            
            let imageUrl;
            
            if (this.useFirebase) {
                // Upload to Firebase Storage with year_month format
                imageUrl = await firebaseService.uploadImage(imageBuffer, storyKey, ageLabel);
            } else {
                // Save locally (fallback)
                const imagePath = path.join(__dirname, '../data/images', `story_${storyKey}_age_${ageLabel}.jpeg`);
                const imageDir = path.dirname(imagePath);
                if (!fs.existsSync(imageDir)) {
                    fs.mkdirSync(imageDir, { recursive: true });
                }
                fs.writeFileSync(imagePath, imageBuffer);
                imageUrl = `/data/images/${path.basename(imagePath)}`;
            }
            
            const duration = Date.now() - startTime;
            console.log(`[Image Job] Image generated successfully in ${duration}ms for job: ${imageJobId}`);
            
            return { imageUrl, duration };
        } catch (error) {
            console.error(`[Image Job] Image generation failed for job: ${imageJobId}`, error);
            throw error;
        }
    }

    async fillMissingEarlyStories(character) {
        // Fill missing stories from age 0 to current age
        for (let age = 0; age <= character.age; age++) {
            const existingStory = character.storyHistory.find(story => story.age === age);
            
            if (!existingStory) {
                let storyText = '';
                let lifeStage = '';
                
                if (age === 0) {
                    storyText = `Meet ${character.name}, a precious newborn with ${character.hairColor} hair and ${character.eyeColor} eyes, just beginning their digital journey in this world.`;
                    lifeStage = 'newborn';
                } else if (age <= 2) {
                    storyText = `${character.name}, now ${age} year${age > 1 ? 's' : ''} old, explores the world with growing curiosity and wonder.`;
                    lifeStage = 'toddler';
                } else if (age <= 5) {
                    storyText = `At ${age} years old, ${character.name} discovers new adventures each day with innocent joy and boundless imagination.`;
                    lifeStage = 'child';
                } else if (age <= 12) {
                    storyText = `${character.name}, an ${age}-year-old, continues growing and learning with their developing personality shining through.`;
                    lifeStage = 'kid';
                } else if (age <= 17) {
                    storyText = `${character.name}, now ${age} years old, navigates the teenage years with evolving dreams and aspirations.`;
                    lifeStage = 'teenager';
                } else {
                    storyText = `${character.name}, a ${age}-year-old adult, has grown into a remarkable person with their own unique journey.`;
                    lifeStage = 'adult';
                }

                character.storyHistory.push({
                    key: this.generateUniqueKey(),
                    age: age,
                    story: storyText,
                    image: age === character.age ? character.currentImage : null,
                    audio: age === character.age ? character.currentAudio : null,
                    timestamp: new Date(Date.now() - (character.age - age) * 24 * 60 * 60 * 1000).toISOString(), // Fake past timestamps
                    lifeStage: lifeStage,
                    recentEvents: []
                });
            }
        }

        // Sort stories by age
        character.storyHistory.sort((a, b) => a.age - b.age);
        
        // Save the updated character
        await this.saveCharacter(character);
    }

    async generateCharacterContent(character, io = null, retryCount = 0) {
        // Check if already generating to prevent duplicates
        if (this.isGenerating) {
            console.log('Character content generation already in progress, skipping...');
            return null;
        }

        this.isGenerating = true;
        const maxRetries = 2;
        const storyKey = this.generateUniqueKey();
        
        // Calculate age label for file naming
        const years = Math.floor(character.age / 12);
        const months = character.age % 12;
        const ageLabel = `${years}y_${months}m`;
        
        try {
            if (io) io.emit('loadingStep', { step: 2, message: 'Creating image prompt...', completed: false });
            
            // Generate special prompt for deceased character
            let imagePrompt;
            if (character.currentLifeStage === 'deceased') {
                const maxYears = Math.floor(character.maxAge / 12);
                imagePrompt = `A peaceful funeral scene with flowers, candles, and mourners gathered to honor a beloved ${character.gender} who lived to age ${maxYears}. Photorealistic, respectful, solemn atmosphere with soft lighting, elegant funeral setting, people dressed in black paying respects, beautiful floral arrangements, dignified and peaceful memorial service.`;
            } else {
                imagePrompt = await aiServices.generateCharacterPrompt(character);
            }
            
            if (io) io.emit('loadingStep', { step: 2, message: 'Image prompt created', completed: true });
            
            if (io) io.emit('loadingStep', { step: 3, message: 'Generating character image...', completed: false });
            
            // Create image generation job for Heroku compatibility
            const imageJobId = `img_${storyKey}_${Date.now()}`;
            const imageResult = await this.generateImageAsync(imagePrompt, imageJobId, character, io, ageLabel);
            
            const imageUrl = imageResult.imageUrl;
            if (io) io.emit('loadingStep', { step: 3, message: 'Character image generated', completed: true });
            
            if (io) io.emit('loadingStep', { step: 4, message: 'Creating personality quote...', completed: false });
            const quote = await aiServices.generateCharacterSummary(character);
            if (io) io.emit('loadingStep', { step: 4, message: 'Personality quote created', completed: true });
            
            if (io) io.emit('loadingStep', { step: 5, message: 'Generating voice audio...', completed: false });
            const audioStream = await aiServices.generateVoice(quote);
            
            let audioUrl;
            if (this.useFirebase) {
                // Convert stream to buffer and upload to Firebase Storage
                const audioBuffer = await firebaseService.streamToBuffer(audioStream);
                audioUrl = await firebaseService.uploadAudio(audioBuffer, storyKey, ageLabel);
            } else {
                // Save locally (fallback)
                const audioPath = path.join(__dirname, '../data/audio', `story_${storyKey}_age_${ageLabel}.mp3`);
                const audioDir = path.dirname(audioPath);
                if (!fs.existsSync(audioDir)) {
                    fs.mkdirSync(audioDir, { recursive: true });
                }
                
                const writer = fs.createWriteStream(audioPath);
                audioStream.pipe(writer);
                
                await new Promise((resolve, reject) => {
                    writer.on('finish', resolve);
                    writer.on('error', reject);
                });
                
                audioUrl = `/data/audio/${path.basename(audioPath)}`;
            }
            
            if (io) io.emit('loadingStep', { step: 5, message: 'Voice audio generated', completed: true });
            
            // Update or add story to history with image and audio
            const existingStoryIndex = character.storyHistory.findIndex(story => story.age === character.age);
            const storyEntry = {
                key: storyKey,
                age: character.age,
                story: quote,
                image: imageUrl, // Store the image URL for this age
                audio: audioUrl, // Store the audio URL for this age
                timestamp: new Date().toISOString(),
                lifeStage: character.currentLifeStage,
                recentEvents: character.lifeEvents.slice(-3) // Last 3 events
            };

            if (existingStoryIndex !== -1) {
                // Update existing story
                character.storyHistory[existingStoryIndex] = storyEntry;
            } else {
                // Add new story
                character.storyHistory.push(storyEntry);
            }
            
            // Keep all stories for complete character history
            // Note: Removed the 10-story limit to preserve full life journey
            
            character.currentImage = imageUrl;
            character.currentQuote = quote;
            character.currentAudio = audioUrl;
            character.lastUpdate = new Date().toISOString();
            
            await this.saveCharacter(character);
            
            this.isGenerating = false; // Release lock
            
            return {
                character,
                completed: true
            };
        } catch (error) {
            console.error('Error generating character content:', error);
            
            // Check if this is a timeout error and we can retry
            const isTimeoutError = error.message.includes('timeout') || error.message.includes('timed out') || error.name === 'APIConnectionTimeoutError';
            
            if (isTimeoutError && retryCount < maxRetries) {
                console.log(`Timeout error, retrying... Attempt ${retryCount + 1}/${maxRetries + 1}`);
                if (io) io.emit('loadingStep', { step: 1, message: `Retrying due to timeout... (${retryCount + 1}/${maxRetries + 1})`, completed: false });
                
                // Wait 3 seconds before retry
                await new Promise(resolve => setTimeout(resolve, 3000));
                
                // Retry the entire process
                return await this.generateCharacterContent(character, io, retryCount + 1);
            }
            
            // If we've exhausted retries or it's not a timeout error, handle the error
            let errorMessage = 'Failed to generate character content';
            if (isTimeoutError) {
                errorMessage = 'Character generation timed out after multiple attempts. AI services may be experiencing issues.';
                console.error('Character generation failed after retries:', errorMessage);
            } else if (error.message.includes('API')) {
                errorMessage = 'AI service error. Please check your API keys and try again.';
                console.error('API error:', errorMessage);
            } else {
                console.error('Unknown error:', error.message);
            }
            
            // Don't emit alert, just log and emit socket error
            if (io) io.emit('characterError', { error: errorMessage });
            
            this.isGenerating = false; // Release lock on error
            throw error;
        }
    }

    getNextUpdateTime(character) {
        if (!character) return null;
        
        const lastUpdate = new Date(character.lastUpdate);
        const intervalMinutes = character.ageInterval;
        const nextUpdate = new Date(lastUpdate.getTime() + (intervalMinutes * 60 * 1000));
        
        return nextUpdate;
    }

    getTimeUntilNextUpdate(character) {
        const nextUpdate = this.getNextUpdateTime(character);
        if (!nextUpdate) return null;
        
        const now = new Date();
        const timeLeft = nextUpdate - now;
        
        if (timeLeft <= 0) return 0;
        
        return Math.ceil(timeLeft / 1000);
    }

    getLifeStageForAge(ageInMonths) {
        const years = this.getYearsFromMonths(ageInMonths);
        
        if (ageInMonths === 0) return 'newborn';
        else if (years <= 2) return 'toddler';
        else if (years <= 5) return 'child';
        else if (years <= 12) return 'kid';
        else if (years <= 17) return 'teenager';
        else return 'adult';
    }

    // Convert age to months for more granular development
    getAgeInMonths(age) {
        return age * 12;
    }

    // Convert months to years and months for display
    formatAgeDisplay(ageInMonths) {
        const years = Math.floor(ageInMonths / 12);
        const months = ageInMonths % 12;
        
        if (years === 0) {
            return `${months} month${months !== 1 ? 's' : ''} old`;
        } else if (months === 0) {
            return `${years} year${years !== 1 ? 's' : ''} old`;
        } else {
            return `${years}y ${months}m old`;
        }
    }

    // Get years from months for life stage calculation
    getYearsFromMonths(ageInMonths) {
        return Math.floor(ageInMonths / 12);
    }

    async resetCharacter() {
        try {
            if (this.useFirebase) {
                await firebaseService.resetCharacter();
            } else {
                // Fallback to local file system
                if (fs.existsSync(this.dataPath)) {
                    fs.unlinkSync(this.dataPath);
                }
                
                const imageDir = path.join(__dirname, '../data/images');
                const audioDir = path.join(__dirname, '../data/audio');
                
                [imageDir, audioDir].forEach(dir => {
                    if (fs.existsSync(dir)) {
                        const files = fs.readdirSync(dir);
                        files.forEach(file => {
                            if (file.startsWith('story_')) {
                                fs.unlinkSync(path.join(dir, file));
                            }
                        });
                    }
                });
            }
            
            return true;
        } catch (error) {
            console.error('Error resetting character:', error);
            return false;
        }
    }
}

module.exports = new CharacterService();