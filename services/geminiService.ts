import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ClinicalExtractionResult } from "../types";

const extractionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    demographics: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING, description: "Patient name if available, else 'Unknown'" },
        age: { type: Type.STRING, description: "Patient age if available" },
        gender: { type: Type.STRING, description: "Patient gender" },
        dob: { type: Type.STRING, description: "Date of birth" },
        mrn: { type: Type.STRING, description: "Medical Record Number" },
      }
    },
    summary: { type: Type.STRING, description: "A concise executive summary of the clinical note (max 3 sentences)." },
    medications: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          dosage: { type: Type.STRING },
          frequency: { type: Type.STRING },
          route: { type: Type.STRING, description: "e.g., Oral, IV" },
        },
        required: ["name"]
      }
    },
    conditions: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          status: { type: Type.STRING, description: "Active, Resolved, Chronic, History Of, or Suspected" },
          icd10_potential_code: { type: Type.STRING, description: "A potential ICD-10 code for this condition" }
        },
        required: ["name", "status"]
      }
    },
    allergies: {
      type: Type.ARRAY,
      items: { type: Type.STRING }
    },
    vitals: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "e.g., BP, HR, Temp" },
          value: { type: Type.STRING },
          unit: { type: Type.STRING }
        },
        required: ["name", "value"]
      }
    },
    procedures: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          date: { type: Type.STRING },
          notes: { type: Type.STRING }
        },
        required: ["name"]
      }
    },
    confidence_score: { type: Type.NUMBER, description: "Confidence score from 0-100 regarding the quality of extraction" }
  },
  required: ["demographics", "medications", "conditions", "allergies", "vitals", "procedures", "summary"]
};

export const extractClinicalData = async (
  text: string, 
  imageBase64?: string | null,
  datasetContext: string = "General Practice"
): Promise<ClinicalExtractionResult> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const promptText = `
      Task: Extract structured clinical data from the provided input. The input may be raw text or an image of a handwritten doctor's note.
      
      Dataset/Context Mode: ${datasetContext}
      Instruction: Utilize terminology, abbreviations, and clinical patterns specific to the "${datasetContext}" dataset/domain to interpret the input accurately.
      
      Steps:
      1. If an image is provided, perform high-accuracy OCR to transcribe the handwritten or printed text. Correct for common handwriting artifacts.
      2. Analyze the text (transcribed or provided) to identify clinical entities.
      3. Map findings to the required JSON structure.
      4. If specific fields are missing, use null or empty string. Do not hallucinate data.
      
      Clinical Text/Context:
      ${text}
    `;

    const parts: any[] = [];

    // Handle Image Part
    if (imageBase64) {
      // Check if it's a data URL or raw base64
      const match = imageBase64.match(/^data:(.+);base64,(.+)$/);
      if (match) {
        const mimeType = match[1];
        const data = match[2];
        parts.push({ inlineData: { mimeType, data } });
      } else {
        // Assume PNG if raw base64 is passed, though ideally should be full data URL
        parts.push({ inlineData: { mimeType: 'image/png', data: imageBase64 } });
      }
    }

    // Add Text Prompt Part
    parts.push({ text: promptText });

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: extractionSchema,
        temperature: 0.1, // Low temperature for high precision
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("Empty response from AI");
    }

    return JSON.parse(resultText) as ClinicalExtractionResult;

  } catch (error) {
    console.error("Extraction failed:", error);
    throw error;
  }
};