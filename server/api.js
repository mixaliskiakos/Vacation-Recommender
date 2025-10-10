import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const OpenAIApiKey = process.env.OPENAI_API_KEY;

if (!OpenAIApiKey) {
  console.error("Error: OPENAI_API_KEY environment variable is not set.");
  process.exit(1);
}

// Create OpenAI client
const openai = new OpenAI({
  apiKey: OpenAIApiKey,
});

export default openai;
