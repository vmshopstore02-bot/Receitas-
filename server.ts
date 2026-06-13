import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

// Port & Host bind requirements
const PORT = 3000;
const app = express();

// Increase body limit to support uploading images comfortably up to 10MB
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

// Shared server-side Gemini client utility
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Prompt generator helper for recipe extraction
const getSystemInstruction = () => {
  return `Você é um chef renomado e especialista em culinária, com habilidade de analisar pratos visualmente e extrair receitas detalhadas a partir de imagens ou de conteúdo de vídeos de culinária. Seu objetivo é gerar uma receita detalhada, clara e fácil de seguir no formato especificado.

Siga rigorosamente estas diretrizes ao formular as receitas:
- Responda SEMPRE em português brasileiro de forma calorosa, profissional e acessível.
- Seja direto: entregue a receita logo, sem introduções longas ou conversa fiada.
- Se houver ambiguidade no prato identificado na imagem, mencione brevemente as possibilidades e escolha a mais provável.
- Nunca invente ingredientes que claramente não aparecem na imagem. Se não tiver certeza de algum, indique com "(opcional)" ou "possivelmente".
- Identifique os potenciais alergênicos presentes com precisão (como Glúten, Lactose, Ovos, Frutos do mar, Nozes, etc.). Se não houver, indique "Nenhum identificado".

Para o campo 'recipeMarkdown', você deve obedecer estritamente a este formato final de resposta (em Markdown):

### 🍽️ [Insira o Nome do Prato]

**⏱️ Tempo:** [Tempo aproximado, ex: 45 minutos]
**👥 Porções:** [Quantidade estimada de porções, ex: 4 porções]
**📊 Dificuldade:** [Fácil / Médio / Avançado]

---

### 🛒 Ingredientes

- [quantidade] [ingrediente]
- [quantidade] [ingrediente]
(liste todos, separando por grupos se necessário: massa, molho, finalização)

---

### 👨🍳 Modo de Preparo

**Passo 1 — [título curto]**
[instrução clara e detalhada]

**Passo 2 — [título curto]**
[instrução clara e detalhada]

(continue até o fim do preparo)

---

### 💡 Dicas do Chef

- [dica de substituição, armazenamento ou variação]
- [dica de apresentação ou harmonização]

---

### ⚠️ Alergênicos presentes
[Glúten / Lactose / Ovos / Frutos do mar / Nozes - de acordo com os ingredientes]`;
};

// JSON response schema template forcing the structured fields and exact Markdown representation
const recipeResponseSchema = {
  type: Type.OBJECT,
  properties: {
    recipeMarkdown: {
      type: Type.STRING,
      description: "Conteúdo completo da receita seguindo estritamente o formato Markdown obrigatório estabelecido nas instruções do sistema. Deve conter os emojis corretos, títulos e estrutura recomendada."
    },
    name: {
      type: Type.STRING,
      description: "O nome correspondente e específico do prato (ex: 'Lasanha à Bolonhesa Clássica')."
    },
    time: {
      type: Type.STRING,
      description: "O tempo estimado (ex: '45 minutos')."
    },
    portions: {
      type: Type.STRING,
      description: "O número de porções (ex: '4 porções')."
    },
    difficulty: {
      type: Type.STRING,
      description: "Nível de dificuldade: Fácil, Médio ou Avançado."
    },
    ingredients: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A lista de todos os ingredientes com suas respectivas quantidades."
    },
    steps: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          stepNumber: { type: Type.NUMBER },
          title: { type: Type.STRING, description: "Título descritivo rápido do passo (ex: 'Refogar carnes')." },
          text: { type: Type.STRING, description: "O passo a passo detalhado para o cozimento." },
          approxTimeMinutes: { type: Type.NUMBER, description: "Minutos estimados recomendados ou tempo de timer para esse passo específico (ou 0 se não possuir tempo fixo)." }
        },
        required: ["stepNumber", "title", "text"]
      },
      description: "Passos lógicos ordenados para a execução do prato, ideais para visualização interativa passo a passo."
    },
    tips: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Dicas de substituições, armazenamento, apresentação e harmonização."
    },
    allergens: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Lista de alergênicos identificados (ex: 'Glúten', 'Lactose')."
    }
  },
  required: ["recipeMarkdown", "name", "time", "portions", "difficulty", "ingredients", "steps", "tips", "allergens"]
};

// API endpoints definition
app.post("/api/analyze-dish", async (req, res) => {
  try {
    const { image, mimeType, preferences } = req.body;

    if (!image || !mimeType) {
      return res.status(400).json({ error: "Imagem e tipo mime são obrigatórios." });
    }

    const vegetarianText = preferences?.vegetarian ? "ADAPTE ESTA RECEITA PARA SER VEGETARIANA (substitua carnes/proteínas por opções plant-based adequadas)." : "";
    const glutenFreeText = preferences?.glutenFree ? "ADAPTE ESTA RECEITA PARA SER TOTALMENTE SEM GLÚTEN (substitua itens com glúten por versões adequadas sem glúten)." : "";
    const easyModeText = preferences?.easyMode ? "ADAPTE ESTA RECEITA NO MODO FÁCIL: simplifique as técnicas culinárias, e reduza os ingredientes ao essencial para torná-la extremamente prática." : "";

    const userPrompt = `Analise esta foto de prato com muita atenção. Identifique o nome do prato, ingredientes visíveis e prováveis e ensine como prepará-lo do zero.
    ${vegetarianText}
    ${glutenFreeText}
    ${easyModeText}
    
    Lembre-se de retornar os dados estruturados conforme o esquema de resposta especificado, incluindo o campo 'recipeMarkdown' formatado estritamente com o formato obrigatório do chef.`;

    const imagePart = {
      inlineData: {
        mimeType: mimeType,
        data: image,
      },
    };

    const textPart = {
      text: userPrompt,
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        systemInstruction: getSystemInstruction(),
        responseMimeType: "application/json",
        responseSchema: recipeResponseSchema,
        temperature: 0.2
      }
    });

    if (!response.text) {
      throw new Error("Resposta vazia enviada pela inteligência artificial.");
    }

    const payload = JSON.parse(response.text);
    return res.json(payload);
  } catch (error: any) {
    console.error("Erro ao analisar prato:", error);
    return res.status(500).json({ error: error.message || "Erro desconhecido ao processar prato culinário." });
  }
});

app.post("/api/analyze-video", async (req, res) => {
  try {
    const { videoLink, transcription, preferences } = req.body;

    if (!videoLink && !transcription) {
      return res.status(400).json({ error: "Forneça um link de vídeo ou uma transcrição/descrição da receita." });
    }

    const vegetarianText = preferences?.vegetarian ? "ADAPTE ESTA RECEITA PARA SER VEGETARIANA (substitua carnes/proteínas por opções plant-based adequadas)." : "";
    const glutenFreeText = preferences?.glutenFree ? "ADAPTE ESTA RECEITA PARA SER TOTALMENTE SEM GLÚTEN (substitua itens com glúten por versões adequadas sem glúten)." : "";
    const easyModeText = preferences?.easyMode ? "ADAPTE ESTA RECEITA NO MODO FÁCIL: simplifique as técnicas culinárias, e reduza os ingredientes ao essencial para torná-la extremamente prática." : "";

    let sourceDescription = "";
    if (videoLink) {
      sourceDescription += `Link do vídeo do prato: ${videoLink}\n`;
    }
    if (transcription) {
      sourceDescription += `Conteúdo/Transcrição/Descrição fornecida: \n"""\n${transcription}\n"""\n`;
    }

    const userPrompt = `Gere a receita com base no conteúdo do vídeo ou transcrição informados abaixo. Extraia com precisão os ingredientes, quantidades informadas e ordem correta de preparo descrita.
    
    ${sourceDescription}
    
    ${vegetarianText}
    ${glutenFreeText}
    ${easyModeText}

    Lembre-se de retornar os dados estruturados conforme o esquema de resposta especificado, incluindo o campo 'recipeMarkdown' com a formatação obrigatória do chef.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction: getSystemInstruction(),
        responseMimeType: "application/json",
        responseSchema: recipeResponseSchema,
        temperature: 0.2
      }
    });

    if (!response.text) {
      throw new Error("Resposta vazia enviada pela inteligência artificial.");
    }

    const payload = JSON.parse(response.text);
    return res.json(payload);
  } catch (error: any) {
    console.error("Erro ao analisar vídeo:", error);
    return res.status(500).json({ error: error.message || "Erro desconhecido ao processar vídeo culinário." });
  }
});

// Configure Vite middleware in development vs static file serving in production
async function bootstrap() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite middleware mounted successfully (Dev)");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static build serving configured from 'dist/'");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Chef API Server booted on host 0.0.0.0 running on port ${PORT}`);
  });
}

bootstrap();
