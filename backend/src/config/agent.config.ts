import { ChatGroq } from "@langchain/groq";
import { config } from "./app.config.js";

export const agentLLM = new ChatGroq({

    apiKey: config.groqApiKey,
    model: config.groqModel,
    temperature: 0,
    maxRetries: 1,
    maxTokens: 1500

});