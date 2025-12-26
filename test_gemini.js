import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from 'dotenv';
dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY;

console.log("Checking API Key...");
if (!API_KEY) {
    console.error("❌ GEMINI_API_KEY is missing from .env");
    process.exit(1);
} else {
    console.log(`✅ API Key found: ${API_KEY.substring(0, 5)}...`);
}

const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-pro" });

async function run() {
    try {
        const prompt = "Bonjour, tu fonctionnes ?";
        console.log("Sending prompt to Gemini...");
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        console.log("✅ Response received:");
        console.log(text);
    } catch (error) {
        console.error("❌ Error communicating with Gemini:");
        console.error(error);
    }
}

run();
