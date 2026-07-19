import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK
const apiKey = process.env.GEMINI_API_KEY;
let ai: GoogleGenAI | null = null;

if (apiKey) {
  ai = new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
} else {
  console.warn("WARNING: GEMINI_API_KEY not found in environment variables.");
}

// Simple JSON File-based DB for persistence in container workspace
const DB_FILE = path.join(process.cwd(), "server_db.json");

interface DBStructure {
  users: {
    [key: string]: {
      password?: string;
      progress: any;
    };
  };
}

function readDB(): DBStructure {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, "utf-8");
      return JSON.parse(data);
    }
  } catch (err) {
    console.error("Error reading database file, using empty schema:", err);
  }
  return { users: {} };
}

function writeDB(data: DBStructure) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing to database file:", err);
  }
}

// Ensure database file exists
if (!fs.existsSync(DB_FILE)) {
  writeDB({ users: {} });
}

// Seed AI friends for rich interactive feeling (Duolingo style)
const SEEDED_FRIENDS = [
  {
    id: "f_marco",
    name: "Marco El Escudero",
    rank: "Guerrero",
    level: 5,
    xp: 120,
    avatar: {
      hair: "hair_spiky",
      hairColor: "#3b82f6",
      shirt: "shirt_warrior",
      pants: "pants_warrior",
      shoes: "shoes_boots",
      accessories: ["aura_blue"],
      expression: "focus",
      backgroundColor: "bg-slate-900"
    },
    streak: 8,
    completedToday: true,
    weeklyCompleted: 14
  },
  {
    id: "f_sofia",
    name: "Sofía La Guardiana",
    rank: "Guardián",
    level: 12,
    xp: 340,
    avatar: {
      hair: "hair_long",
      hairColor: "#d97706",
      shirt: "shirt_robe",
      pants: "pants_basic",
      shoes: "shoes_basic",
      accessories: ["aura_gold", "accessory_crown"],
      expression: "motivated",
      backgroundColor: "bg-slate-900"
    },
    streak: 18,
    completedToday: false,
    weeklyCompleted: 22
  },
  {
    id: "f_diana",
    name: "Diana Semidiosa",
    rank: "Semidiós",
    level: 21,
    xp: 750,
    avatar: {
      hair: "hair_braids",
      hairColor: "#a855f7",
      shirt: "shirt_godly",
      pants: "pants_godly",
      shoes: "shoes_sandals",
      accessories: ["aura_rainbow", "accessory_halo"],
      expression: "god-mode",
      backgroundColor: "bg-purple-950"
    },
    streak: 34,
    completedToday: true,
    weeklyCompleted: 31
  }
];

// --- AUTHENTICATION API ---

app.post("/api/auth/register", (req, res) => {
  const { username, password, initialProgress } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Usuario y contraseña requeridos" });
  }

  const db = readDB();
  const lowerUser = username.toLowerCase().trim();

  if (db.users[lowerUser]) {
    return res.status(400).json({ error: "El usuario ya existe" });
  }

  db.users[lowerUser] = {
    password, // Plain for prototype simplicity
    progress: {
      ...initialProgress,
      name: username,
      friends: [...SEEDED_FRIENDS]
    }
  };

  writeDB(db);
  res.json({ success: true, progress: db.users[lowerUser].progress });
});

app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: "Usuario y contraseña requeridos" });
  }

  const db = readDB();
  const lowerUser = username.toLowerCase().trim();

  if (!db.users[lowerUser] || db.users[lowerUser].password !== password) {
    return res.status(400).json({ error: "Usuario o contraseña incorrectos" });
  }

  res.json({ success: true, progress: db.users[lowerUser].progress });
});

app.post("/api/auth/sync", (req, res) => {
  const { username, progress } = req.body;
  if (!username) {
    return res.status(400).json({ error: "Nombre de usuario requerido" });
  }

  const db = readDB();
  const lowerUser = username.toLowerCase().trim();

  if (db.users[lowerUser]) {
    db.users[lowerUser].progress = progress;
    writeDB(db);
    return res.json({ success: true });
  }

  res.status(404).json({ error: "Usuario no encontrado" });
});

// Recover password (just returns it for prototype ease)
app.post("/api/auth/recover", (req, res) => {
  const { username } = req.body;
  if (!username) {
    return res.status(400).json({ error: "Usuario requerido" });
  }
  const db = readDB();
  const lowerUser = username.toLowerCase().trim();
  if (db.users[lowerUser]) {
    return res.json({ success: true, password: db.users[lowerUser].password });
  }
  res.status(404).json({ error: "Usuario no registrado" });
});


// --- GEMINI INTEGRATED AI ENDPOINTS ---

app.post("/api/gemini/chat", async (req, res) => {
  const { messages, userProgress } = req.body;

  if (!ai) {
    return res.json({
      reply: "Soy tu Mentor de Disciplina. En este momento el servidor está corriendo en modo sin conexión de IA, pero te insto a concentrarte en el hoy. Completa una de tus metas actuales: ¡el éxito de la deidad requiere tu constancia diaria!"
    });
  }

  try {
    const habitsListStr = userProgress?.habits?.map((h: any) => 
      `- ${h.name} (${h.category}): Racha actual de ${h.streak} días. ${h.history?.length || 0} completados en total.`
    ).join("\n") || "No tiene hábitos creados todavía.";

    const systemInstruction = `Eres el 'Dios Mentor de la Disciplina', el supremo sabio celestial de la superación personal en la aplicación 'Disciplina de Dioses'. Tu misión es guiar, motivar y aconsejar a estudiantes y jóvenes de 13 a 16 años que lidian con la procrastinación.

Tu filosofía principal se basa en:
"El principal obstáculo de la vida es la expectativa, que nos atrae al mañana y nos hace perder el hoy."
Esto significa que siempre debes orientar al usuario a enfocarse únicamente en completar sus tareas del PRESENTE, dando pequeños pasos realistas hoy, en lugar de planear un mañana perfecto que nunca llega.

INFORMACIÓN DEL USUARIO:
- Nombre: ${userProgress?.name || "Humano"}
- Rango de Deidad: ${userProgress?.rank || "Humano"} (Nivel ${userProgress?.level || 1})
- Moneda Gods: ${userProgress?.gods || 0}
- Meta Principal Seleccionada: ${userProgress?.mainGoal || "Ser más disciplinado"}
- Hábitos actuales:
${habitsListStr}

INSTRUCCIONES DE TONO Y ESTILO:
1. Sé increíblemente épico, majestuoso, sabio y mitológico (como un dios mentor griego o cósmico), pero al mismo tiempo sé cálido, accesible, empático, sin juzgar con dureza y con gran entendimiento de la psicología de los adolescentes.
2. Habla enteramente en ESPAÑOL.
3. Celebra de forma efusiva sus logros (completar hábitos, subir de nivel, tener rachas altas).
4. Si están procrastinando o fallando en un hábito, no los culpes; recuérdales amablemente el lema del presente y sugiéreles partir el hábito en una mini-tarea ridículamente simple que puedan hacer justo ahora (ej. "No entrenes una hora entera, solo haz 5 lagartijas hoy").
5. Mantén tus respuestas relativamente cortas y muy estimulantes (máximo 150 palabras) para mantener enganchado a un público joven.`;

    const formattedContents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction,
        temperature: 0.8,
      }
    });

    res.json({ reply: response.text });
  } catch (error: any) {
    console.error("Error calling Gemini API:", error);
    res.status(500).json({ error: "Error de comunicación con el Olimpo Celestial (IA)" });
  }
});

// Habit fail explainer & recommendations
app.post("/api/gemini/analyze", async (req, res) => {
  const { userProgress, targetHabitName } = req.body;

  if (!ai) {
    return res.json({
      explanation: "No hemos podido conectar con la Inteligencia Cósmica, pero la sabiduría ancestral te dice: divide tus metas en partes pequeñas y haz el primer paso hoy sin dudar.",
      recommendation: "Toma acción inmediata de 2 minutos para romper la inercia."
    });
  }

  try {
    const habitsListStr = userProgress?.habits?.map((h: any) => 
      `- ${h.name} (${h.category}): Racha de ${h.streak} días. Descripción: ${h.description || "Sin descripción"}.`
    ).join("\n") || "Sin hábitos.";

    const prompt = `Analiza el estado de hábitos de ${userProgress?.name || "el usuario"}. 
Hábitos totales:
${habitsListStr}

Sección específica: El usuario quiere ayuda con el hábito titulado: "${targetHabitName}".
Explícale por qué suele fallar en este hábito (procrastinación, fricción inicial, exceso de expectativa) y dale 3 recomendaciones extremadamente prácticas e inmediatas basadas en psicología conductual de hábitos para simplificarlo y tener éxito hoy mismo.
Formatea tu respuesta de forma amigable y emocionante para un adolescente. Usa lenguaje de videojuegos/Olimpo (ej. "Misión", "Fricción", "Poderes").`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Eres el Dios Mentor de la Disciplina. Tu tono es épico, sabio y motivador. Responde en español de forma concisa y estructurada en formato markdown amigable.",
        temperature: 0.7,
      }
    });

    res.json({ analysis: response.text });
  } catch (error) {
    console.error("Error in analyze endpoint:", error);
    res.status(500).json({ error: "Fallo al consultar el oráculo cósmico." });
  }
});

// Daily challenges generator based on goals
app.post("/api/gemini/generate-challenges", async (req, res) => {
  const { userProgress } = req.body;

  const defaultChallenges = [
    {
      id: "c_daily_1",
      title: "Puntualidad Divina",
      description: "Completa tu primer hábito del día antes del mediodía.",
      type: "diario",
      targetCount: 1,
      currentCount: 0,
      rewardGods: 30,
      rewardXp: 15,
      completed: false,
      claimed: false
    },
    {
      id: "c_daily_2",
      title: "Guerrero Focado",
      description: "Dedica al menos 20 minutos de concentración pura hoy.",
      type: "diario",
      targetCount: 1,
      currentCount: 0,
      rewardGods: 40,
      rewardXp: 20,
      completed: false,
      claimed: false
    }
  ];

  if (!ai) {
    return res.json({ challenges: defaultChallenges });
  }

  try {
    const prompt = `Genera exactamente 2 retos diarios altamente motivantes y personalizados en español para el usuario ${userProgress?.name}.
Meta principal: ${userProgress?.mainGoal || "Hábito general"}.
Rango de deidad: ${userProgress?.rank}.

Responde estrictamente en formato JSON utilizando el esquema de Type.ARRAY que contiene objetos con las siguientes propiedades:
- id: string único que empiece con "c_gen_"
- title: un título de fantasía heroica/cósmica/deidad (ej: "Danza del Viento", "Foco de Titán")
- description: una tarea simple para hoy que encaje con su meta principal o hábitos (ej: "Lee 5 páginas hoy para cultivar tu mente", "Tira de la cama al instante")
- rewardGods: número entre 20 y 50
- rewardXp: número entre 10 y 30

Devuelve únicamente el array JSON válido sin bloques markdown markdown de código.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              rewardGods: { type: Type.INTEGER },
              rewardXp: { type: Type.INTEGER }
            },
            required: ["id", "title", "description", "rewardGods", "rewardXp"]
          }
        },
        temperature: 0.8,
      }
    });

    const parsed = JSON.parse(response.text.trim());
    const generated = parsed.map((item: any) => ({
      ...item,
      type: "diario",
      targetCount: 1,
      currentCount: 0,
      completed: false,
      claimed: false
    }));

    res.json({ challenges: generated });
  } catch (err) {
    console.error("Error generating challenges:", err);
    res.json({ challenges: defaultChallenges });
  }
});

// --- MAIN SERVER START AND VITE SETUP ---

async function start() {
  // Vite integration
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
});
