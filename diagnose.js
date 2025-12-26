import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = "AIzaSyAo__XdRSc_LzYXB7wwBmZ06N_5qrB6kPw";
const genAI = new GoogleGenerativeAI(API_KEY);

async function listModels() {
    console.log("🔍 Connexion à Google pour lister les modèles accessibles...");
    try {
        // Cette fonction n'existe pas directement sur l'instance top-level dans certaines versions anciennes du SDK,
        // mais on va essayer d'appeler l'API manuellement si besoin, ou utiliser une méthode de test simple.
        // Le SDK actuel a genAI.getGenerativeModel but no direct listModels on the main client usually?
        // Actually, checking docs: currently NO easy listModels in the node SDK directly exposed nicely on the main class in all versions.
        // But we can just try a few known ones and print the specific error.

        const modelsToTry = ["gemini-1.5-flash", "gemini-pro", "gemini-1.0-pro", "gemini-1.5-pro-latest"];

        for (const m of modelsToTry) {
            process.stdout.write(`Testing ${m}: `);
            try {
                const model = genAI.getGenerativeModel({ model: m });
                const result = await model.generateContent("Test");
                console.log("✅ OK");
                return; // Found one!
            } catch (e) {
                console.log(`❌ ${e.message.split('[')[0]}`); // Print short error
            }
        }
        console.log("Aucun modèle n'a fonctionné.");
    } catch (error) {
        console.error("❌ Erreur critique:", error);
    }
}

listModels();
