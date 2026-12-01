import { GoogleGenAI } from "@google/genai";
import "dotenv/config";

if(!process.env.GEMINI_API_KEY){
    throw new Error("gemini key is not there")
}


const ai = new GoogleGenAI({
    apiKey:process.env.GEMINI_API_KEY
})

export default ai;