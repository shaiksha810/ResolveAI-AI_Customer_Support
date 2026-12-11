import Groq from "groq-sdk";

import { config } from "./app.config.js";


export const groq = new Groq({

    apiKey: config.groqApiKey,

    timeout: 20000,

    maxRetries: 1

});