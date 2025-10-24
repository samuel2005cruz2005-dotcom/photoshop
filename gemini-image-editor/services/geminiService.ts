
import { GoogleGenAI, Modality } from "@google/genai";

// Helper to strip the "data:image/jpeg;base64," prefix from the data URL
const base64FromDataUrl = (dataUrl: string): string => dataUrl.split(',')[1];

export const editImage = async (
  base64ImageDataUrl: string,
  mimeType: string,
  prompt: string
): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const base64Data = base64FromDataUrl(base64ImageDataUrl);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });
    
    // According to the schema, the response should have one or more parts.
    // We iterate to find the first one with image data.
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const editedBase64 = part.inlineData.data;
        const editedMimeType = part.inlineData.mimeType;
        // Reconstruct the data URL for easy display in an <img> tag
        return `data:${editedMimeType};base64,${editedBase64}`;
      }
    }

    throw new Error("No image data found in the API response.");

  } catch (error) {
    console.error("Error editing image with Gemini:", error);
    if (error instanceof Error) {
        // Propagate a more user-friendly error message
        return Promise.reject(new Error(`API request failed: ${error.message}`));
    }
    return Promise.reject(new Error("An unknown error occurred while contacting the Gemini API."));
  }
};
