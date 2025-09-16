const admin = require('firebase-admin');
const path = require('path');

class FirebaseService {
    constructor() {
        this.initialized = false;
        this.db = null;
        this.storage = null;
        this.bucket = null;
        this.init();
    }

    init() {
        try {
            if (!this.initialized) {
                let serviceAccount;
                
                // Check if running on Heroku (with base64 encoded service account)
                if (process.env.FIREBASE_SERVICE_ACCOUNT_BASE64) {
                    const serviceAccountJson = Buffer.from(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64, 'base64').toString('utf8');
                    serviceAccount = JSON.parse(serviceAccountJson);
                } else {
                    // Local development - use JSON file
                    serviceAccount = require('../fb/bitboy-59ed4-firebase-adminsdk-fbsvc-34b744aad0.json');
                }
                
                admin.initializeApp({
                    credential: admin.credential.cert(serviceAccount),
                    projectId: process.env.FIREBASE_PROJECT_ID || 'bitboy-59ed4',
                    storageBucket: process.env.FIREBASE_STORAGE_BUCKET || 'bitboy-59ed4.firebasestorage.app'
                });

                this.db = admin.firestore();
                this.storage = admin.storage();
                this.bucket = this.storage.bucket();
                this.initialized = true;
                
                console.log('Firebase Admin SDK initialized successfully');
            }
        } catch (error) {
            console.error('Firebase initialization error:', error);
            throw error;
        }
    }

    // Character CRUD operations
    async saveCharacter(characterData) {
        try {
            const docRef = this.db.collection('characters').doc('current');
            await docRef.set({
                ...characterData,
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            });
            console.log('Character saved to Firestore');
            return true;
        } catch (error) {
            console.error('Error saving character to Firestore:', error);
            throw error;
        }
    }

    async loadCharacter() {
        try {
            const docRef = this.db.collection('characters').doc('current');
            const doc = await docRef.get();
            
            if (doc.exists) {
                const data = doc.data();
                // Convert Firestore timestamps back to ISO strings
                if (data.createdAt && data.createdAt.toDate) {
                    data.createdAt = data.createdAt.toDate().toISOString();
                }
                if (data.lastUpdate && data.lastUpdate.toDate) {
                    data.lastUpdate = data.lastUpdate.toDate().toISOString();
                }
                if (data.updatedAt && data.updatedAt.toDate) {
                    data.updatedAt = data.updatedAt.toDate().toISOString();
                }
                
                console.log('Character loaded from Firestore');
                return data;
            } else {
                console.log('No character found in Firestore');
                return null;
            }
        } catch (error) {
            console.error('Error loading character from Firestore:', error);
            throw error;
        }
    }

    async resetCharacter() {
        try {
            // Delete character document
            const docRef = this.db.collection('characters').doc('current');
            await docRef.delete();
            
            // Delete all character files from storage
            await this.deleteCharacterFiles();
            
            console.log('Character reset in Firestore and Storage');
            return true;
        } catch (error) {
            console.error('Error resetting character:', error);
            throw error;
        }
    }

    // Storage operations for images and audio
    async uploadFile(buffer, fileName, contentType) {
        try {
            const file = this.bucket.file(fileName);
            const stream = file.createWriteStream({
                metadata: {
                    contentType: contentType,
                },
                public: true // Make files publicly accessible
            });

            return new Promise((resolve, reject) => {
                stream.on('error', reject);
                stream.on('finish', async () => {
                    try {
                        // Make file public
                        await file.makePublic();
                        const publicUrl = `https://storage.googleapis.com/${this.bucket.name}/${fileName}`;
                        console.log(`File uploaded to Firebase Storage: ${publicUrl}`);
                        resolve(publicUrl);
                    } catch (error) {
                        reject(error);
                    }
                });
                stream.end(buffer);
            });
        } catch (error) {
            console.error('Error uploading file to Firebase Storage:', error);
            throw error;
        }
    }

    async uploadImage(imageBuffer, storyKey, ageLabel) {
        try {
            const fileName = `images/story_${storyKey}_age_${ageLabel}.jpeg`;
            return await this.uploadFile(imageBuffer, fileName, 'image/jpeg');
        } catch (error) {
            console.error('Error uploading image:', error);
            throw error;
        }
    }

    async uploadAudio(audioBuffer, storyKey, ageLabel) {
        try {
            const fileName = `audio/story_${storyKey}_age_${ageLabel}.mp3`;
            return await this.uploadFile(audioBuffer, fileName, 'audio/mpeg');
        } catch (error) {
            console.error('Error uploading audio:', error);
            throw error;
        }
    }

    async deleteCharacterFiles() {
        try {
            // List all files with character-related prefixes
            const [imageFiles] = await this.bucket.getFiles({ prefix: 'images/story_' });
            const [audioFiles] = await this.bucket.getFiles({ prefix: 'audio/story_' });
            
            const allFiles = [...imageFiles, ...audioFiles];
            
            // Delete all files
            const deletePromises = allFiles.map(file => file.delete());
            await Promise.all(deletePromises);
            
            console.log(`Deleted ${allFiles.length} character files from Firebase Storage`);
        } catch (error) {
            console.error('Error deleting character files:', error);
            // Don't throw error, just log it
        }
    }

    // Helper method to convert audio stream to buffer
    async streamToBuffer(stream) {
        return new Promise((resolve, reject) => {
            const chunks = [];
            stream.on('data', chunk => chunks.push(chunk));
            stream.on('end', () => resolve(Buffer.concat(chunks)));
            stream.on('error', reject);
        });
    }

    // History operations
    async saveCharacterHistory(character) {
        try {
            const historyData = {
                name: character.name,
                age: character.age,
                gender: character.gender,
                hairColor: character.hairColor,
                eyeColor: character.eyeColor,
                personality: character.personality,
                currentLifeStage: character.currentLifeStage,
                currentImage: character.currentImage,
                currentQuote: character.currentQuote,
                currentAudio: character.currentAudio,
                storyHistory: character.storyHistory || [],
                lifeEvents: character.lifeEvents || [],
                timestamp: admin.firestore.FieldValue.serverTimestamp()
            };

            // Save to history collection with timestamp-based ID
            const historyRef = this.db.collection('character_history');
            await historyRef.add(historyData);
            
            console.log('Character history saved to Firestore');
            return true;
        } catch (error) {
            console.error('Error saving character history:', error);
            throw error;
        }
    }

    async getCharacterHistory(limit = 50) {
        try {
            const historyRef = this.db.collection('character_history')
                .orderBy('timestamp', 'desc')
                .limit(limit);
            
            const snapshot = await historyRef.get();
            const history = [];
            
            snapshot.forEach(doc => {
                const data = doc.data();
                // Convert Firestore timestamps
                if (data.timestamp && data.timestamp.toDate) {
                    data.timestamp = data.timestamp.toDate().toISOString();
                }
                history.push({ id: doc.id, ...data });
            });
            
            console.log(`Loaded ${history.length} character history entries from Firestore`);
            return history;
        } catch (error) {
            console.error('Error loading character history:', error);
            throw error;
        }
    }
}

module.exports = new FirebaseService();
