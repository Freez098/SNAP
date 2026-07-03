import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText } from 'ai';

const google = createGoogleGenerativeAI({ apiKey: 'AIzaSyCzCxUb2RkMdiGPfGmU9FfR5u5gxid8jUc' });

const modelsToTest = [
  'gemini-2.0-flash',
  'gemini-1.5-flash', 
  'gemini-pro',
  'models/gemini-2.0-flash',
  'models/gemini-1.5-flash',
];

for (const m of modelsToTest) {
  try {
    const { text } = await generateText({
      model: google(m),
      prompt: 'Say hi',
    });
    console.log(`✅ ${m} works:`, text.substring(0, 30));
    break;
  } catch (e) {
    console.log(`❌ ${m}:`, e.data?.error?.message || e.message);
  }
}
