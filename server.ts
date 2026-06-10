import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

let aiInstance: GoogleGenAI | null = null;
function getGeminiClient() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined in environment variables.");
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiInstance;
}

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    title: {
      type: Type.STRING,
      description: "Un título creativo, pedagógico y muy atractivo para la sesión de clase, en español.",
    },
    theme: {
      type: Type.STRING,
      description: "El tema central de la clase.",
    },
    level: {
      type: Type.STRING,
      description: "El nivel educativo solicitado.",
    },
    durationMin: {
      type: Type.INTEGER,
      description: "Duración completa de la clase en minutos.",
    },
    focus: {
      type: Type.STRING,
      description: "Enfoque de la clase.",
    },
    hook: {
      type: Type.STRING,
      description: "Un gancho introductorio (Hook) de entre 150 y 250 palabras en español, que actúe de motivación para enganchar a los estudiantes conectándolo con el mundo real o situaciones sorprendentes.",
    },
    durationDistribution: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          activity: { type: Type.STRING, description: "Nombre corta de la etapa de la sesión." },
          durationMin: { type: Type.INTEGER, description: "Duración en minutos de esta sección." },
          description: { type: Type.STRING, description: "Explicación breve de lo que realiza el profesor u alumnos." },
        },
        required: ["activity", "durationMin", "description"],
      },
    },
    concepts: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          concept: { type: Type.STRING, description: "Nombre del concepto clave." },
          explanation: { type: Type.STRING, description: "Definición sencilla y adaptada al nivel educativo." },
          example: { type: Type.STRING, description: "Un ejemplo analógico o de la vida cotidiana." },
        },
        required: ["concept", "explanation", "example"],
      },
    },
    detailedSections: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          heading: { type: Type.STRING, description: "Subtítulo del apartado explicativo." },
          content: { type: Type.STRING, description: "Explicación profunda, explicada de forma clara y envolvente acorde al nivel educativo." },
          highlightText: { type: Type.STRING, description: "Dato curioso, reto mental o nota importante para memorizar." },
        },
        required: ["heading", "content"],
      },
    },
    practicalActivity: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING, description: "Título de la dinámica o taller práctico." },
        instructions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Lista numerada o en secuencia de pasos para realizar la actividad."
        },
        materials: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Materiales mínimos requeridos (físicos, de casa o digitales)."
        },
        estimatedTimeMin: { type: Type.INTEGER, description: "Minutos destinados a la actividad." },
      },
      required: ["name", "instructions", "materials", "estimatedTimeMin"],
    },
    quiz: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          question: { type: Type.STRING, description: "La pregunta formulada de forma directa." },
          options: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "4 opciones de respuesta posibles. Solo una es correcta."
          },
          correctIndex: { type: Type.INTEGER, description: "Indice del array de opciones (0, 1, 2 o 3) que corresponde a la respuesta correcta." },
          explanation: { type: Type.STRING, description: "Por qué es correcta esa opción, aportando retroalimentación didáctica." },
        },
        required: ["question", "options", "correctIndex", "explanation"],
      },
    },
    homeworkChallenge: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING, description: "Título creativo de la tarea para casa." },
        description: { type: Type.STRING, description: "Instrucciones de la tarea, que debe motivar la investigación u aplicación real fuera de clase." },
        deliverable: { type: Type.STRING, description: "El entregable concreto (un dibujo, composición, resumen, maqueta, etc.)" },
      },
      required: ["title", "description", "deliverable"],
    },
    slides: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          slideTitle: { type: Type.STRING, description: "Título de la diapositiva." },
          bulletPoints: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "3 o 4 viñetas clave o ideas breves que resumen la diapositiva."
          }
        },
        required: ["slideTitle", "bulletPoints"],
      },
    },
  },
  required: [
    "title",
    "theme",
    "level",
    "durationMin",
    "focus",
    "hook",
    "durationDistribution",
    "concepts",
    "detailedSections",
    "practicalActivity",
    "quiz",
    "homeworkChallenge",
    "slides",
  ],
};

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // Main Generator endpoint
  app.post("/api/class/generate", async (req, res) => {
    try {
      const { theme, level, durationMin, focus } = req.body;

      if (!theme || !theme.trim()) {
        return res.status(400).json({ error: "Por favor, ingresa una temática para la clase." });
      }

      const client = getGeminiClient();

      const prompt = `
        Genera una clase educativa completa y de alta calidad basada en los siguientes parámetros:
        
        - Temática: "${theme}"
        - Nivel Educativo del Alumnado: "${level || "General"}"
        - Duración de la Clase: ${durationMin || 60} minutos
        - Enfoque Pedagógico: "${focus || "Equilibrado"}"

        Ajusta estrictamente la dificultad de los conceptos, la profundidad de las secciones, el vocabulario técnico, el tipo de dinámica grupal recomendada, y la complejidad del cuestionario y tarea al Nivel Educativo proporcionado ("${level}"). Por ejemplo:
        - Si el nivel es Educación Primaria, usa analogías sencillas, actividades dinámicas y divertidas, un tono estimulante y alegre, y preguntas sencillas.
        - Si el nivel es Universidad, debe tener profundidad científica/académica rigurosa, un tono formal y retador, preguntas complejas y una actividad reflexiva o de debate avanzado.
        
        Genera toda la información requerida asegurando que el contenido sea preciso, pedagógico y esté completamente redactado en español.
      `;

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: `Eres un diseñador curricular, docente de excelencia y consultor pedagógico galardonado a nivel internacional. Tu misión es confeccionar planes de clases y material interactivo excepcionalmente valiosos, claros, atractivos y perfectamente graduados según la madurez cognoscitiva del nivel indicado.`,
          responseMimeType: "application/json",
          responseSchema: responseSchema,
          temperature: 0.85,
        },
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("No se recibió respuesta o contenido de la API de Gemini.");
      }

      const classData = JSON.parse(responseText);
      
      // Assign a stable ID
      classData.id = "class_" + Math.random().toString(36).substr(2, 9);
      classData.createdAt = new Date().toISOString();

      return res.json(classData);
    } catch (error: any) {
      console.error("Error generating class:", error);
      return res.status(500).json({
        error: error.message || "Error interno al procesar la solicitud con la Inteligencia Artificial.",
      });
    }
  });

  // Vite middleware setup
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
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
