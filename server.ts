import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of Gemini client
let ai: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!ai) {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key === "AIzaSyBkEwa4kQVwZFMr-oLkLHrfZBVFy8s0Djg") {
      throw new Error("GEMINI_API_KEY_MISSING");
    }
    ai = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return ai;
}

// API endpoint for Gemini chat advisor
app.post("/api/chat", async (req, res) => {
  const { messages } = req.body;
  if (!messages || !Array.isArray(messages)) {
    res.status(400).json({ error: "Invalid messages format. Expected an array of objects." });
    return;
  }

  try {
    const client = getGeminiClient();
    
    // Format messages for the chat API
    // The last message is the user prompt, others are history
    const lastMessage = messages[messages.length - 1];
    const history = messages.slice(0, messages.length - 1).map((msg: any) => ({
      role: msg.role === "assistant" ? "model" as const : "user" as const,
      parts: [{ text: msg.content }]
    }));

    const chatInstance = client.chats.create({
      model: "gemini-3.5-flash",
      config: {
        systemInstruction: `Eres un experto técnico en administración de sistemas, redes y Home Labs, especializado en proyectos de bajo costo (específicamente armar laboratorios con PCs usadas o reacondicionadas de $100 dólares o menos, como Mini PCs HP ProDesk, Dell OptiPlex Micro, Lenovo ThinkCentre Tiny, o Raspberry Pi).
Tus respuestas deben estar orientadas a la optimización de recursos, el uso de Proxmox VE, Docker, CasaOS, Linux Server y servicios útiles autoalojados (Self-Hosted) como Pi-hole, Jellyfin, Home Assistant, WireGuard y Nextcloud.
Responde de forma clara, directa, con un tono amigable, entusiasta, educativo y técnico pero accesible en español. Siempre prioriza la eficiencia, seguridad de red local, bajo consumo eléctrico y facilidad de uso. Ofrece plantillas de Docker Compose o comandos de consola útiles cuando el usuario los necesite.`,
      },
      history: history
    });

    const response = await chatInstance.sendMessage({
      message: lastMessage.content
    });

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    if (error.message === "GEMINI_API_KEY_MISSING") {
      res.status(403).json({
        error: "missing_key",
        reply: "⚠️ No se ha detectado una clave de API de Gemini válida en el entorno. Para poder utilizar el Consultor IA en tiempo real, configura la clave `GEMINI_API_KEY` en la pestaña **Settings > Secrets** (Configuración > Secretos) en el panel de Google AI Studio. Mientras tanto, puedes usar la base de conocimiento local integrada."
      });
    } else {
      res.status(500).json({
        error: "api_error",
        reply: "⚠️ Ocurrió un error al consultar con el cerebro de IA de Gemini. Asegúrate de que tu conexión y clave de API sean válidas. Detalle: " + (error.message || "Error desconocido")
      });
    }
  }
});

async function bootstrap() {
  // Vite dev server middleware integration
  if (process.env.NODE_ENV !== "production") {
    console.log("Starting in development mode with Vite middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Starting in production mode...");
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

bootstrap().catch(err => {
  console.error("Failed to start server:", err);
});
