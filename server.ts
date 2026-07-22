import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client server-side safely
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY environment variable is missing.");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

// 1. Weather AI Insights Endpoint
app.post("/api/ai/weather-insights", async (req, res) => {
  try {
    const { location, current, daily, hourly, unitPreferences } = req.body;

    if (!location || !current) {
      return res.status(400).json({ error: "Missing required weather context data." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Fallback deterministic AI insights if key is not configured
      return res.json({
        summary: `Currently ${current.weatherCondition} in ${location.name} with temperatures around ${current.temperature}°${unitPreferences?.temp || 'C'}. ${current.precipitation > 0 ? 'Light precipitation expected.' : 'Conditions remain mostly clear.'}`,
        highlights: [
          `Humidity is at ${current.humidity}%`,
          `Wind speed reaching ${current.windSpeed} ${unitPreferences?.wind || 'km/h'}`,
          `UV Index sitting at ${current.uvIndex}`
        ],
        clothing: current.temperature < 12 
          ? "Wear a warm coat, scarf, and layered clothing." 
          : current.temperature < 22 
          ? "Light jacket or sweater recommended with comfortable pants." 
          : "Breathable cotton clothing, sunglasses, and comfortable footwear.",
        travel: current.visibility < 5 
          ? "Caution advised while driving due to reduced visibility." 
          : current.precipitation > 2 
          ? "Slippery roads possible. Allow extra stopping distance." 
          : "Ideal travel conditions with clear road visibility.",
        activities: {
          running: current.temperature > 30 || current.precipitation > 5 ? "Fair" : "Excellent",
          cycling: current.windSpeed > 30 ? "Caution" : "Good",
          gardening: current.precipitation > 10 ? "Not Recommended" : "Optimal",
          laundry: current.humidity > 80 || current.precipitation > 0.5 ? "Indoor Drying Only" : "Great Outdoor Drying"
        },
        healthAlerts: [
          current.uvIndex >= 6 ? "High UV levels: Sunscreen SPF 30+ and hat strongly recommended between 11 AM - 3 PM." : null,
          current.temperature >= 33 ? "Heatwave Warning: Stay hydrated and limit prolonged direct sun exposure." : null,
          current.windSpeed >= 40 ? "Wind Advisory: Secure loose outdoor items." : null
        ].filter(Boolean),
        timeOfDayAdvice: {
          morning: "Fresh conditions for morning routines.",
          afternoon: `Peak temperature around ${current.temperature + 2}°${unitPreferences?.temp || 'C'}.`,
          evening: "Mild evening expected, ideal for dining or a short walk."
        }
      });
    }

    const ai = getGeminiClient();

    const prompt = `
You are an expert meteorological AI intelligence consultant analyzing weather data for ${location.name}, ${location.country || ''}.
Provide structured, highly practical weather recommendations and warnings based on this live weather dataset:

Location: ${location.name}, ${location.admin1 || ''}, ${location.country || ''}
Timezone: ${location.timezone || 'UTC'}
Current Temp: ${current.temperature}°${unitPreferences?.temp || 'C'} (Feels like ${current.feelsLike}°${unitPreferences?.temp || 'C'})
Condition: ${current.weatherCondition} (WMO Code ${current.weatherCode})
Humidity: ${current.humidity}%
Wind Speed: ${current.windSpeed} ${unitPreferences?.wind || 'km/h'}
UV Index: ${current.uvIndex}
Pressure: ${current.pressure} hPa
Visibility: ${current.visibility} km
Cloud Cover: ${current.cloudCover}%
Precipitation: ${current.precipitation} mm

Upcoming 24h Summary: Max Rain Prob ${Math.max(...(hourly?.precipitationProbability || [0]))}%, Temp Range ${Math.min(...(hourly?.temperature || [current.temperature]))}° - ${Math.max(...(hourly?.temperature || [current.temperature]))}°
Today's Forecast: Max ${daily?.temperatureMax?.[0] || current.temperature}°, Min ${daily?.temperatureMin?.[0] || current.temperature}°, Sunrise ${daily?.sunrise?.[0] || 'N/A'}, Sunset ${daily?.sunset?.[0] || 'N/A'}

Format your answer as structured JSON matching this exact schema:
{
  "summary": "Short 2-sentence executive summary highlighting the defining weather characteristic today and near-term transition.",
  "highlights": ["3 bullet point key takeaways for quick reading"],
  "clothing": "Specific layer-by-layer clothing & gear recommendation (e.g., umbrella, windbreaker, heavy coat, sunglasses).",
  "travel": "Driving & commuting advice considering visibility, precipitation, wind, and surface conditions.",
  "activities": {
    "running": "Short rating (e.g. 'Ideal', 'Good', 'Challenging', 'Not Recommended') and 1 reason",
    "cycling": "Short rating and 1 reason",
    "gardening": "Short rating and 1 reason",
    "laundry": "Short rating and 1 reason"
  },
  "healthAlerts": ["Array of specific health warnings like High UV, Heatwave, Cold snap, Poor air/storm risk, or empty array if safe"],
  "timeOfDayAdvice": {
    "morning": "Advice for 6 AM - 12 PM",
    "afternoon": "Advice for 12 PM - 6 PM",
    "evening": "Advice for 6 PM - 12 AM"
  }
}
Return strictly valid JSON with no markdown formatting around it.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            highlights: { type: Type.ARRAY, items: { type: Type.STRING } },
            clothing: { type: Type.STRING },
            travel: { type: Type.STRING },
            activities: {
              type: Type.OBJECT,
              properties: {
                running: { type: Type.STRING },
                cycling: { type: Type.STRING },
                gardening: { type: Type.STRING },
                laundry: { type: Type.STRING }
              },
              required: ["running", "cycling", "gardening", "laundry"]
            },
            healthAlerts: { type: Type.ARRAY, items: { type: Type.STRING } },
            timeOfDayAdvice: {
              type: Type.OBJECT,
              properties: {
                morning: { type: Type.STRING },
                afternoon: { type: Type.STRING },
                evening: { type: Type.STRING }
              },
              required: ["morning", "afternoon", "evening"]
            }
          },
          required: ["summary", "highlights", "clothing", "travel", "activities", "healthAlerts", "timeOfDayAdvice"]
        }
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    return res.json(parsed);

  } catch (err: any) {
    console.error("Error generating weather insights with Gemini:", err);
    return res.status(500).json({
      error: "Failed to generate AI weather insights.",
      details: err?.message || String(err)
    });
  }
});

// 2. Weather AI Chatbot Endpoint
app.post("/api/ai/chat", async (req, res) => {
  try {
    const { message, history, weatherContext } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json({
        reply: "Gemini AI Key is currently not set up. Based on the current local data, conditions are " + (weatherContext?.current?.weatherCondition || "stable") + " at " + (weatherContext?.current?.temperature || "--") + "°."
      });
    }

    const ai = getGeminiClient();

    const systemInstruction = `
You are Zenith, an intelligent meteorological AI assistant built into the Weather Intelligence Platform.
You have access to real-time weather parameters for the user's currently selected location:

Current Location: ${weatherContext?.location?.name || 'Selected City'}, ${weatherContext?.location?.country || ''}
Current Weather: ${weatherContext?.current?.temperature || '--'}°${weatherContext?.unitPreferences?.temp || 'C'}, ${weatherContext?.current?.weatherCondition || 'Clear'}
Humidity: ${weatherContext?.current?.humidity || '--'}%, Wind: ${weatherContext?.current?.windSpeed || '--'} ${weatherContext?.unitPreferences?.wind || 'km/h'}, UV: ${weatherContext?.current?.uvIndex || '--'}
Feels Like: ${weatherContext?.current?.feelsLike || '--'}°
Cloud Cover: ${weatherContext?.current?.cloudCover || '--'}%, Pressure: ${weatherContext?.current?.pressure || '--'} hPa

Guidelines:
1. Provide concise, friendly, extremely accurate weather advice, outfit recommendations, event planning tips, or activity safety guidance.
2. If asked about travel, sports, gardening, flight delays, driving conditions, or clothing, leverage the specific metrics provided above.
3. Keep responses readable with markdown formatting (bullet points, bold text).
4. Maintain a helpful, conversational, and professional tone.
`;

    const chat = ai.chats.create({
      model: "gemini-3.6-flash",
      config: {
        systemInstruction
      }
    });

    // Feed conversation history if present
    if (Array.isArray(history) && history.length > 0) {
      for (const h of history.slice(-6)) {
        if (h.role === 'user' || h.role === 'model') {
          await chat.sendMessage({ message: h.content });
        }
      }
    }

    const result = await chat.sendMessage({ message });
    return res.json({ reply: result.text });

  } catch (err: any) {
    console.error("Error in AI chat handler:", err);
    return res.status(500).json({
      error: "Failed to communicate with AI Assistant.",
      details: err?.message || String(err)
    });
  }
});

// Start Express + Vite Server
async function startServer() {
  // Vite middleware setup for Development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Weather Intelligence server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
