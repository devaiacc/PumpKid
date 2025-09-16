const OpenAI = require('openai');
const axios = require('axios');
const FormData = require('form-data');
require('dotenv').config();

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
    timeout: 120000,
});

class AIServices {
    async generateRandomCharacter() {
        try {
            const prompt = `Create a completely random American digital human character with realistic characteristics. Return ONLY a JSON object with these exact fields:
            {
                "name": "realistic American first and last name",
                "gender": "male" or "female" (only these two options),
                "hairColor": "black", "brown", "blonde", "red", "gray", or "white",
                "eyeColor": "brown", "blue", "green", "hazel", or "gray",
                "personality": "detailed personality description with traits, interests, and behavior (2-3 sentences)"
            }
            
            Make each character unique and interesting with typical American names. No additional text, just the JSON.`;

            const completion = await openai.chat.completions.create({
                model: 'gpt-4o',
                messages: [
                    { role: 'system', content: 'You are a character generator. Return only valid JSON with no additional text or formatting.' },
                    { role: 'user', content: prompt }
                ],
                max_tokens: 300,
            });

            let jsonString = completion.choices[0].message.content.trim();
            
            // Remove markdown code blocks if present
            if (jsonString.startsWith('```json')) {
                jsonString = jsonString.replace(/```json\s*/, '').replace(/```\s*$/, '');
            } else if (jsonString.startsWith('```')) {
                jsonString = jsonString.replace(/```\s*/, '').replace(/```\s*$/, '');
            }
            
            return JSON.parse(jsonString.trim());
        } catch (error) {
            console.error('Error generating random character:', error);
            throw error;
        }
    }

    async generateCharacterPrompt(characterData) {
        try {
            // Convert age (in months) to appropriate description
            const ageInMonths = characterData.age;
            const years = Math.floor(ageInMonths / 12);
            const months = ageInMonths % 12;
            
            let ageDescription = '';
            if (ageInMonths === 0) {
                ageDescription = 'newborn baby, 0-1 weeks old, very small and delicate';
            } else if (ageInMonths <= 12) {
                ageDescription = `${ageInMonths} month old baby`;
            } else if (years <= 2) {
                ageDescription = `${years} year ${months} month old toddler`;
            } else if (years <= 5) {
                ageDescription = `${years} year old child`;
            } else if (years <= 12) {
                ageDescription = `${years} year old kid`;
            } else if (years <= 17) {
                ageDescription = `${years} year old teenager`;
            } else {
                ageDescription = `${years} year old adult`;
            }

            // Check for recent life events with visual context
            let visualContext = '';
            if (characterData.lifeEvents && characterData.lifeEvents.length > 0) {
                const recentEvent = characterData.lifeEvents[characterData.lifeEvents.length - 1];
                if (recentEvent && recentEvent.age === characterData.age && recentEvent.visual) {
                    visualContext = `\n\nContext: ${recentEvent.visual}`;
                }
            }

            const prompt = `Create a detailed Stable Diffusion prompt for a realistic human portrait:
            
            Subject: ${ageDescription}, ${characterData.gender}
            Hair: ${characterData.hairColor} hair
            Eyes: ${characterData.eyeColor} eyes${visualContext}
            
            Style requirements:
            - Photorealistic, high quality portrait
            - Professional photography style
            - Natural lighting, soft shadows
            - Age-appropriate clothing and appearance
            - Context-appropriate setting and background
            - Sharp focus, detailed facial features
            - No cartoon, anime, or stylized elements
            
            Generate only the Stable Diffusion prompt, no additional text.`;

            const completion = await openai.chat.completions.create({
                model: 'gpt-4o',
                messages: [
                    { role: 'system', content: 'You are an expert at creating Stable Diffusion prompts for photorealistic human portraits. Focus on realistic, age-appropriate representations.' },
                    { role: 'user', content: prompt }
                ],
                max_tokens: 200,
            });

            return completion.choices[0].message.content;
        } catch (error) {
            console.error('Error generating character prompt:', error);
            throw error;
        }
    }

    async generateCharacterSummary(characterData) {
        try {
            // Build context from story history and life events (simplified)
            let storyContext = '';
            if (characterData.storyHistory && characterData.storyHistory.length > 0) {
                const lastStory = characterData.storyHistory[characterData.storyHistory.length - 1];
                if (lastStory && lastStory.age < characterData.age) {
                    storyContext = `\n\nPrevious: "${lastStory.story}"`;
                }
            }

            let lifeEventsContext = '';
            if (characterData.lifeEvents && characterData.lifeEvents.length > 0) {
                const recentEvent = characterData.lifeEvents[characterData.lifeEvents.length - 1];
                if (recentEvent && recentEvent.age === characterData.age) {
                    lifeEventsContext = `\n\nRecent event: ${recentEvent.description}`;
                }
            }

            // Convert age in months to appropriate description
            const ageInMonths = characterData.age;
            const years = Math.floor(ageInMonths / 12);
            const months = ageInMonths % 12;
            
            let prompt = '';
            
            if (characterData.currentLifeStage === 'deceased') {
                const maxYears = Math.floor(characterData.maxAge / 12);
                prompt = `As a respectful, gentle narrator, tell viewers about the peaceful passing of ${characterData.name}, who lived a full life of ${maxYears} years. Speak about their completed journey with dignity and warmth, celebrating the beautiful story they lived. Honor their memory and the joy they brought to those who followed their digital journey. Keep it under 2 sentences and respectful.`;
            } else if (ageInMonths === 0) {
                prompt = `As a warm, gentle narrator, describe the precious moment of ${characterData.name}, a newborn baby with ${characterData.hairColor} hair and ${characterData.eyeColor} eyes, just entering the world. Paint a picture of this innocent soul beginning their digital journey. Speak as if you're telling viewers about this beautiful new life. Keep it under 2 sentences and heartwarming.`;
            } else if (ageInMonths <= 12) {
                const monthText = ageInMonths === 1 ? '1 month' : `${ageInMonths} months`;
                prompt = `As a storytelling narrator, describe ${characterData.name}, now ${monthText} old, discovering the world around them. Share their developing personality: ${characterData.personality}. Tell viewers about this baby's growing awareness and wonder. ${lifeEventsContext ? 'Reference any recent developments in their young life.' : ''} Speak like a children's book narrator, warm and engaging. Keep it under 2 sentences.${storyContext}${lifeEventsContext}`;
            } else if (years <= 2) {
                const ageText = months === 0 ? `${years} year${years > 1 ? 's' : ''}` : `${years} year${years > 1 ? 's' : ''} and ${months} month${months > 1 ? 's' : ''}`;
                prompt = `As a storytelling narrator, describe ${characterData.name}, now ${ageText} old, discovering the world around them. Share their personality: ${characterData.personality}. Tell viewers about this toddler's curious adventures and growing wonder. ${lifeEventsContext ? 'Reference any recent developments in their young life.' : ''} Speak like a children's book narrator, warm and engaging. Keep it under 2 sentences.${storyContext}${lifeEventsContext}`;
            } else if (years <= 5) {
                prompt = `As a narrator, tell viewers about ${characterData.name}, a ${years}-year-old child full of imagination and wonder. Describe their personality: ${characterData.personality}. Paint a picture of their innocent explorations and the joy they bring to those watching their journey. ${lifeEventsContext ? 'Weave in their recent life experiences naturally.' : ''} Make it sound like a bedtime story narrator. Keep it under 2 sentences.${storyContext}${lifeEventsContext}`;
            } else if (years <= 12) {
                prompt = `As a storyteller, introduce viewers to ${characterData.name}, a ${years}-year-old who is growing and learning every day. Highlight their developing personality: ${characterData.personality}. Describe their current stage of life and what makes them special to those following their story. ${lifeEventsContext ? 'Include how recent events have shaped them.' : ''} Speak warmly to the audience. Keep it under 2 sentences.${storyContext}${lifeEventsContext}`;
            } else if (years <= 17) {
                prompt = `As a narrator, present ${characterData.name}, a ${years}-year-old teenager navigating the complexities of growing up. Describe their evolving personality: ${characterData.personality}. Tell viewers about this young person's journey toward adulthood and the unique qualities that define them. ${lifeEventsContext ? 'Show how recent experiences have influenced their growth.' : ''} Speak as a wise storyteller sharing their tale. Keep it under 2 sentences.${storyContext}${lifeEventsContext}`;
            } else {
                prompt = `As an eloquent narrator, introduce viewers to ${characterData.name}, a ${years}-year-old adult who has matured through their digital journey. Describe their fully developed personality: ${characterData.personality}. Share with the audience what this remarkable person has become and the wisdom they've gained. ${lifeEventsContext ? 'Reflect on how their life experiences have shaped who they are today.' : ''} Speak as a thoughtful storyteller. Keep it under 2 sentences.${storyContext}${lifeEventsContext}`;
            }

            const completion = await openai.chat.completions.create({
                model: 'gpt-4o',
                messages: [
                    { role: 'system', content: 'You are a warm, engaging narrator telling the continuing story of a digital human to an audience. You have access to their previous story chapters and life events. Create a coherent narrative that builds upon their history while introducing new elements. Speak directly to viewers as if you are a documentary narrator or storyteller. Use descriptive, emotional language that helps the audience connect with and understand this person\'s journey. Make each story feel like a natural continuation of their life.' },
                    { role: 'user', content: prompt }
                ],
                max_tokens: 120,
            });

            return completion.choices[0].message.content;
        } catch (error) {
            console.error('Error generating character summary:', error);
            throw error;
        }
    }

    async generateImage(prompt) {
        try {
            let data = new FormData();
            data.append('prompt', prompt);
            data.append('seed', 0);
            data.append('output_format', 'jpeg');

            let config = {
                method: 'post',
                maxBodyLength: Infinity,
                url: 'https://api.stability.ai/v2beta/stable-image/generate/ultra',
                headers: {
                    'Authorization': `Bearer ${process.env.STABILITY_API_KEY}`,
                    'Accept': 'image/*',
                    ...data.getHeaders()
                },
                data: data,
                responseType: 'arraybuffer'
            };

            const response = await axios(config);
            if (!response.data) {
                throw new Error('API did not return image data.');
            }

            return Buffer.from(response.data);
        } catch (error) {
            console.error('Error generating image:', error);
            throw error;
        }
    }

    async generateVoice(text) {
        try {
            const tts_url = `https://api.elevenlabs.io/v1/text-to-speech/${process.env.VOICE_ID}/stream`;
            const headers = {
                "Accept": "application/json",
                "xi-api-key": process.env.VOICE_API_KEY,
                "Content-Type": "application/json"
            };
            const data = {
                text: text,
                model_id: "eleven_multilingual_v2",
                voice_settings: {
                    stability: 0.5,
                    similarity_boost: 0.8,
                    style: 0.0,
                    use_speaker_boost: true
                }
            };

            const response = await axios.post(tts_url, data, { headers, responseType: 'stream' });
            return response.data;
        } catch (error) {
            console.error('Error generating voice:', error);
            throw error;
        }
    }
}

module.exports = new AIServices();