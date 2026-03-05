import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { GoogleGenAI, Modality } from "@google/genai";

// Initialize Gemini using AI integrations
const ai = new GoogleGenAI({
  apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY,
  httpOptions: {
    apiVersion: "",
    baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL,
  },
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post(api.identifications.create.path, async (req, res) => {
    try {
      const input = api.identifications.create.input.parse(req.body);
      
      // The input.image is a data URL (e.g., "data:image/jpeg;base64,...")
      // Extract the mime type and base64 data
      const match = input.image.match(/^data:([^;]+);base64,(.+)$/);
      if (!match) {
        return res.status(400).json({ message: "Invalid image format. Expected base64 data URL." });
      }
      
      const mimeType = match[1];
      const base64Data = match[2];

      // Call Gemini to identify the image
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          {
            role: "user",
            parts: [
              { text: "Identify what is in this image. Structure your response as follows:\n1. History: Provide a detailed history of the subject.\n2. Architecture & Design: Describe the architectural style, design elements, and structural points.\n3. Details: Provide other details like who built it, dimensions, location, and any other interesting facts." },
              {
                inlineData: {
                  data: base64Data,
                  mimeType: mimeType
                }
              }
            ]
          }
        ]
      });

      const resultText = response.text || "Could not identify the image.";

      // Save to database
      await storage.createIdentification({
        imageUrl: input.image, // In a real app, you'd probably save this to cloud storage, but for now we can store the data URL or just a placeholder
        result: resultText
      });

      res.status(200).json({ result: resultText });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      console.error("Error processing image:", err);
      res.status(500).json({ message: "Internal server error" });
    }
  });

  return httpServer;
}
