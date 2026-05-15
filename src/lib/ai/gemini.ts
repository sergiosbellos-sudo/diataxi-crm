import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

export const geminiModel = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

/**
 * Analyzes a document and extracts information.
 */
export async function analyzeDocument(fileBuffer: Buffer, mimeType: string) {
  const prompt = `
    Analyze this document and extract the following information in JSON format:
    - owner_name (full name of the property owner)
    - property_address (full address of the property)
    - property_area (area in square meters, number only)
    - document_type (e.g., E9, Building Permit, Deed, etc.)
    
    If any information is not found, return null for that field.
    Only return the JSON object.
  `;

  const result = await geminiModel.generateContent([
    prompt,
    {
      inlineData: {
        data: fileBuffer.toString("base64"),
        mimeType,
      },
    },
  ]);

  const response = await result.response;
  const text = response.text();
  
  try {
    // Clean up potential markdown formatting from the response
    const jsonString = text.replace(/```json|```/g, "").trim();
    return JSON.parse(jsonString);
  } catch (error) {
    console.error("Error parsing Gemini response:", error);
    return null;
  }
}

/**
 * Chat assistant for CRM queries.
 */
export async function chatAssistant(query: string, context: string) {
  const prompt = `
    You are an AI assistant for "Diataxi", a Civil Engineering CRM.
    Context about the current state of the CRM (e.g., clients, projects):
    ${context}

    User Question: ${query}

    Answer the user's question concisely based on the provided context. 
    If you need to perform an action or run a query that is not possible with the provided context, suggest what information is missing.
    Always answer in Greek unless the user speaks another language.
  `;

  const result = await geminiModel.generateContent(prompt);
  const response = await result.response;
  return response.text();
}
