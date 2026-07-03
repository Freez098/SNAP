import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { openai, createOpenAI } from "@ai-sdk/openai";
import { deepseek } from "@ai-sdk/deepseek";
import { anthropic } from "@ai-sdk/anthropic";
import { createGroq } from "@ai-sdk/groq";

/**
 * Konfigurasi berbagai model AI dari Vercel AI SDK
 */

// Fallback logic for Gemini keys
const geminiKeys = (process.env.GOOGLE_GENERATIVE_AI_API_KEYS || process.env.GOOGLE_GENERATIVE_AI_API_KEY || "")
  .split(",")
  .map(k => k.trim())
  .filter(Boolean);

let currentGeminiKeyIndex = 0;

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
const customGeminiFetch = async (url, options) => {
  if (geminiKeys.length === 0) return fetch(url, options);
  const MAX_RETRIES = 2; // Maksimal 3 kali percobaan penuh (Attempt 0, 1, 2)
  let lastResponse;
  let lastError;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    for (let i = 0; i < geminiKeys.length; i++) {
      const index = (currentGeminiKeyIndex + i) % geminiKeys.length;
      const key = geminiKeys[index];
      const headers = new Headers(options.headers);
      headers.set('x-goog-api-key', key);
      const newOptions = { ...options, headers };
      try {
        lastResponse = await fetch(url, newOptions);
        // Jika kena Rate Limit, Quota Exceeded, atau Server Sibuk
        if (lastResponse.status === 429 || lastResponse.status === 403 || lastResponse.status === 503) {
          console.warn(`[AI Engine] Gemini API Key at index ${index} failed (${lastResponse.status}). Trying next key...`);
          currentGeminiKeyIndex = (index + 1) % geminiKeys.length;
          continue;
        }
        if (lastResponse.ok) {
          return lastResponse; // Berhasil!
        }
        
        // HTTP Error lainnya (seperti 400 Bad Request) langsung dikembalikan
        return lastResponse;
      } catch (error) {
        console.warn(`[AI Engine] Fetch error with key at index ${index}:`, error.message);
        lastError = error;
        currentGeminiKeyIndex = (index + 1) % geminiKeys.length;
        continue;
      }
    }
    // Jika SEMUA kunci habis dicoba di putaran ini, beri jeda waktu (Exponential Backoff)
    if (attempt < MAX_RETRIES) {
      const backoffTime = Math.pow(2, attempt) * 1000; // 1 detik, lalu 2 detik
      console.warn(`[AI Engine] All keys exhausted. Waiting ${backoffTime}ms before retrying (Attempt ${attempt + 1}/${MAX_RETRIES})...`);
      await sleep(backoffTime);
    }
  }
  // Jika gagal total setelah semua percobaan
  if (lastResponse) return lastResponse;
  throw lastError || new Error("All AI API requests failed after multiple attempts.");
};

// 1. Google Gemini
export const google = createGoogleGenerativeAI({
  fetch: customGeminiFetch
});

export const geminiModel = google("gemini-2.5-flash");
export const geminiProModel = google("gemini-2.5-pro");

// 2. OpenAI ChatGPT
const openAIKeys = (process.env.OPENAI_API_KEYS || process.env.OPENAI_API_KEY || "")
  .split(",")
  .map(k => k.trim())
  .filter(Boolean);

let currentOpenAIKeyIndex = 0;

const customOpenAIFetch = async (url, options) => {
  if (openAIKeys.length === 0) return fetch(url, options);
  const MAX_RETRIES = 2; // Maksimal 3 kali percobaan penuh
  let lastResponse;
  let lastError;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    for (let i = 0; i < openAIKeys.length; i++) {
      const index = (currentOpenAIKeyIndex + i) % openAIKeys.length;
      const key = openAIKeys[index];
      const headers = new Headers(options.headers);
      headers.set('Authorization', `Bearer ${key}`);
      const newOptions = { ...options, headers };
      try {
        lastResponse = await fetch(url, newOptions);
        if (lastResponse.status === 429 || lastResponse.status === 403 || lastResponse.status === 503) {
          console.warn(`[AI Engine] OpenAI API Key at index ${index} failed (${lastResponse.status}). Trying next key...`);
          currentOpenAIKeyIndex = (index + 1) % openAIKeys.length;
          continue;
        }
        if (lastResponse.ok) {
          return lastResponse;
        }
        return lastResponse;
      } catch (error) {
        console.warn(`[AI Engine] Fetch error with OpenAI key at index ${index}:`, error.message);
        lastError = error;
        currentOpenAIKeyIndex = (index + 1) % openAIKeys.length;
        continue;
      }
    }
    if (attempt < MAX_RETRIES) {
      const backoffTime = Math.pow(2, attempt) * 1000;
      console.warn(`[AI Engine] All OpenAI keys exhausted. Waiting ${backoffTime}ms before retrying...`);
      await sleep(backoffTime);
    }
  }
  if (lastResponse) return lastResponse;
  throw lastError || new Error("All OpenAI API requests failed after multiple attempts.");
};

const customOpenAI = createOpenAI({
  apiKey: openAIKeys[0] || "dummy-key-to-bypass-sdk-check",
  fetch: customOpenAIFetch
});

export const chatgptModel = customOpenAI("gpt-4o-mini");

// 3. DeepSeek
export const deepseekModel = deepseek("deepseek-chat");

// 4. Kimi AI (Moonshot) - Menggunakan API kompatibel OpenAI
const moonshot = createOpenAI({
  baseURL: "https://api.moonshot.cn/v1",
  apiKey: process.env.KIMI_API_KEY,
});
export const kimiModel = moonshot("moonshot-v1-8k");

// 5. Groq - Ultra-fast LLM inference
export const groq = createGroq({
  apiKey: process.env.GROQ_API_KEY,
});
// Default Groq model: llama-3.3-70b-versatile (kuat & cepat)
export const groqModel = groq("llama-3.3-70b-versatile");

// Helper untuk memilih model dinamis
export const getActiveModel = (providerName) => {
  switch (providerName) {
    case "chatgpt":
      return chatgptModel;
    case "deepseek":
      return deepseekModel;
    case "kimi":
      return kimiModel;
    case "groq":
      return groqModel;
    case "gemini":
    default:
      return geminiModel;
  }
};

/**
  * Memilih provider dan model secara dinamis berdasarkan ID model.
  * Mendukung model ID berformat "provider:model-name" maupun deteksi otomatis.
  */
export const selectModel = (modelId) => {
  const defaultModel = "gemini-2.5-flash";
  const id = modelId || defaultModel;

  let provider = "";
  let modelName = id;

  if (id.includes(":")) {
    const parts = id.split(":");
    provider = parts[0].toLowerCase();
    modelName = parts[1];
  } else {
    // Deteksi otomatis berdasarkan pola nama model
    const lower = id.toLowerCase();
    if (lower.startsWith("gemini") || lower.startsWith("google")) {
      provider = "google";
    } else if (lower.startsWith("claude") || lower.startsWith("anthropic")) {
      provider = "anthropic";
    } else if (lower.startsWith("gpt") || lower.startsWith("o1") || lower.startsWith("o3") || lower.startsWith("openai")) {
      provider = "openai";
    } else if (lower.startsWith("deepseek")) {
      provider = "deepseek";
    } else if (lower.startsWith("moonshot") || lower.startsWith("kimi")) {
      provider = "kimi";
    } else if (lower.startsWith("llama") || lower.startsWith("groq") || lower.startsWith("grok") || lower.startsWith("mixtral") || lower.startsWith("whisper")) {
      provider = "groq";
    } else {
      provider = "google";
    }
  }

  // Petakan ke objek model Vercel AI SDK yang tepat
  switch (provider) {
    case "anthropic":
    case "claude":
      return anthropic(modelName);
    case "openai":
    case "chatgpt":
      return customOpenAI(modelName);
    case "deepseek":
      return deepseek(modelName);
    case "kimi":
      return kimiModel;
    case "groq":
    case "grok":
      return groq(modelName);
    case "google":
    case "gemini":
    default:
      // Gunakan instance custom google yang mendukung key-rotation
      return google(modelName);
  }
};
