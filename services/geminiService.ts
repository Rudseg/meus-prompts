import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY || ''; 

// Safe initialization
let ai: GoogleGenAI | null = null;
try {
  if (API_KEY) {
    ai = new GoogleGenAI({ apiKey: API_KEY });
  }
} catch (error) {
  console.error("Failed to initialize GoogleGenAI", error);
}

export const analyzeServiceOrder = async (description: string, type: string): Promise<string> => {
  if (!ai) return "API Key não configurada. Não é possível usar IA no momento.";

  try {
    const model = 'gemini-2.5-flash';
    const prompt = `
      Atue como um especialista sênior em segurança eletrônica.
      Analise a seguinte Ordem de Serviço:
      Tipo: ${type}
      Descrição: "${description}"
      
      Forneça:
      1. Diagnóstico provável (curto).
      2. Lista de ferramentas/materiais recomendados para levar.
      3. Tempo estimado de execução.
      
      Responda em formato de texto simples e direto, em português do Brasil.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });

    return response.text || "Não foi possível gerar uma análise.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Erro ao consultar a IA. Verifique a conexão.";
  }
};
