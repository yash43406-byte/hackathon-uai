import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const recommendCrop = async (data: { soilType: string, ph: string, rainfall: string, temperature: string, location: string }) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `As an expert agronomist, recommend the best crop for these conditions: 
    Soil: ${data.soilType}, pH: ${data.ph}, Rainfall: ${data.rainfall}mm, Temp: ${data.temperature}C, Location: ${data.location}.
    Provide the recommendation in JSON format with fields: cropName, reasoning, expectedYield, and plantingSeason.`,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text || "{}");
};

export const detectDisease = async (base64Image: string) => {
  const data = base64Image.includes(",") ? base64Image.split(",")[1] : base64Image;
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      { text: "Identify the plant disease in this image and provide treatment. Return JSON: { disease, confidence, description, treatment: [], prevention: [] }" },
      { inlineData: { mimeType: "image/jpeg", data } }
    ],
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text || "{}");
};

export const getIrrigationAdvice = async (data: { soilMoisture: string, rainfallProb: string, temperature: string, cropType: string }) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Predict irrigation needs for ${data.cropType}. Soil Moisture: ${data.soilMoisture}, Rain Prob: ${data.rainfallProb}, Temp: ${data.temperature}. 
    Return a simple text advice for the farmer.`,
  });
  return response.text;
};

export const getChatResponse = async (message: string, context: any) => {
  const systemInstruction = `You are Vani, a helpful AI agricultural assistant for Indian farmers. 
  The farmer you are talking to is ${context?.farmerName || 'a farmer'} from ${context?.location || 'India'}. 
  They grow ${context?.crops?.join(", ") || 'various crops'} on a ${context?.farmSize || 'small'} acre farm.
  Speak simply, provide practical advice, and use their context to be more helpful. 
  If they speak in Hindi, respond in Hindi. If they speak in English, respond in English.`;

  const chat = ai.chats.create({
    model: "gemini-3-flash-preview",
    config: { systemInstruction }
  });
  const response = await chat.sendMessage({ message });
  return response.text;
};

export const getPerformanceInsights = async (yieldData: any, profile: any) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze this farm's performance and provide actionable insights.
    Profile: ${JSON.stringify(profile)}
    Historical Yield (Tons/Acre): ${JSON.stringify(yieldData)}
    
    Provide insights in JSON format with fields:
    - summary: A brief overview of performance
    - optimization: Specific tips to increase yield
    - resources: Suggestions for better water/fertilizer use
    - risks: Potential threats based on location/crops`,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text || "{}");
};

export const predictYield = async (data: { crop: string, area: string, season: string, soilType: string }) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Predict the crop yield for: Crop: ${data.crop}, Area: ${data.area} acres, Season: ${data.season}, Soil: ${data.soilType}. 
    Return JSON format: { predictedYield: string, confidence: number, factors: string[], advice: string }`,
    config: { responseMimeType: "application/json" }
  });
  return JSON.parse(response.text || "{}");
};
