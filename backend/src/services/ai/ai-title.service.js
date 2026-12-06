import {ChatGroq} from "@langchain/groq"
import { SystemMessage, HumanMessage } from "langchain";
import { env } from "../../config/env.js"
import * as z from "zod"

const model = new ChatGroq({
  model: "llama-3.3-70b-versatile",
  apiKey: env.GROQ_API_KEY,
  temperature: 0,
});

const structureModel = model.withStructuredOutput(z.object({
    title: z.string().min(1).max(60).describe("The title of the conversation on the basis of te user's message")
}))

export async function generateTitle(message){
    const systemMessage = new SystemMessage(`
        You are an AI assistant that generates a concise and relevant title for a converation based on the user's message.

        ## Follow these guidelines:
        -The title should be concise and relevent to the user's message
        -The title should be no longer than 60 characters.
        -Avoid using generic titles like "Chat" or "Conversation"
        -Foucs on the main topic or intent of the user's message.
        `)
    const humanMessage = new HumanMessage(message)

    const response = await structureModel.invoke([systemMessage,humanMessage])

    return response
}