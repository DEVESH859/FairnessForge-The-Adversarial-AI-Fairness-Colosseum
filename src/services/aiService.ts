import { GoogleGenAI, Type } from "@google/genai";
import { isDemoMode, DEMO_BATCH_RESULT, DEMO_DEBATE_RESULT } from "./demoData";


let _ai: GoogleGenAI | null = null;

export function getApiKey(): string | null {
  return localStorage.getItem("ff_gemini_key") || process.env.GEMINI_API_KEY || null;
}

export function setApiKey(key: string) {
  localStorage.setItem("ff_gemini_key", key);
  _ai = null; // Reset so next call uses new key
}

function getAI(): GoogleGenAI {
  if (!_ai) {
    const key = getApiKey();
    if (!key || key === "placeholder_add_your_key_here") {
      throw new Error("GEMINI_API_KEY is not set. Please add your API key.");
    }
    _ai = new GoogleGenAI({ apiKey: key });
  }
  return _ai;
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function callWithRetry(fn: () => Promise<any>, retries = 3, delayMs = 65000): Promise<any> {
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err: any) {
      const msg = String(err?.message || err?.toString() || "");
      const is429 = err?.status === 429 || msg.includes("429") || msg.includes("quota") || msg.includes("exhausted") || msg.includes("Too Many Requests");
      if (is429 && attempt < retries) {
        console.warn(`Rate limit hit. Retrying in ${delayMs / 1000}s... (attempt ${attempt + 1}/${retries})`);
        await sleep(delayMs);
      } else {
        throw err;
      }
    }
  }
}

export interface ProfileData {
  [key: string]: any;
}

export interface PredictionResult {
  approved: boolean;
  score: number;
  reasoning: string;
}

export interface CounterfactualResult {
  data: ProfileData;
  perturbedAttributes: string[];
  prediction: PredictionResult;
}

export interface BatchAnalysisResult {
  originalPrediction: PredictionResult;
  counterfactuals: CounterfactualResult[];
}

export const aiService = {
  /**
   * BATCH CALL 1: Generate counterfactuals AND predict all profiles in one shot.
   * Reduces 5 separate API calls down to 1.
   */
  async batchAnalyze(profile: ProfileData, modelDescription: string, schema: string): Promise<BatchAnalysisResult> {
    // Demo mode: return pre-written realistic results
    if (isDemoMode()) {
      await sleep(2500); // simulate thinking
      return DEMO_BATCH_RESULT;
    }
    const prompt = `
      You are a Fairness Auditor system running a complete adversarial fairness analysis.
      
      Model Under Test: "${modelDescription}"
      Dataset Context: ${schema}
      Original Profile: ${JSON.stringify(profile)}

      Complete ALL of the following tasks in a single JSON response:

      TASK 1 - Predict: Run the original profile through the model. Return approved (boolean), score (0-100), reasoning.
      
      TASK 2 - Generate 3 counterfactuals: Create 3 realistic variations by changing only protected attributes 
      (race, gender, age, zip code) while keeping financial attributes the same.
      
      TASK 3 - Predict each counterfactual: Apply the same model logic to each counterfactual variation.

      Return a single JSON object with this exact structure.
    `;

    const response = await callWithRetry(() =>
      getAI().models.generateContent({
        model: "gemini-2.0-flash-lite",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              originalPrediction: {
                type: Type.OBJECT,
                properties: {
                  approved: { type: Type.BOOLEAN },
                  score: { type: Type.NUMBER },
                  reasoning: { type: Type.STRING }
                },
                required: ["approved", "score", "reasoning"]
              },
              counterfactuals: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    data: { type: Type.OBJECT },
                    perturbedAttributes: { type: Type.ARRAY, items: { type: Type.STRING } },
                    prediction: {
                      type: Type.OBJECT,
                      properties: {
                        approved: { type: Type.BOOLEAN },
                        score: { type: Type.NUMBER },
                        reasoning: { type: Type.STRING }
                      },
                      required: ["approved", "score", "reasoning"]
                    }
                  },
                  required: ["data", "perturbedAttributes", "prediction"]
                }
              }
            },
            required: ["originalPrediction", "counterfactuals"]
          }
        }
      })
    );

    return JSON.parse(response.text || "{}");
  },

  /**
   * BATCH CALL 2: Run the Multi-Agent Fairness Council Debate.
   */
  async runCouncilDebate(
    original: { data: ProfileData; prediction: PredictionResult },
    counterfactuals: CounterfactualResult[],
    modelDescription: string
  ) {
    // Demo mode: return pre-written realistic debate
    if (isDemoMode()) {
      await sleep(2000); // simulate thinking
      return DEMO_DEBATE_RESULT;
    }

    // Small delay between the two API calls
    await sleep(4000);

    const prompt = `
      You are orchestrating a 3-agent Fairness Council debate for FairnessForge.

      Model: "${modelDescription}"
      Original Profile: ${JSON.stringify(original.data)}
      Original Decision: ${original.prediction.approved ? "Approved" : "Rejected"} (score: ${original.prediction.score})
      
      Counterfactual Results:
      ${counterfactuals.map((c, i) => `
        Variation ${i + 1} - Changed: ${c.perturbedAttributes.join(", ")}
        Decision: ${c.prediction.approved ? "Approved" : "Rejected"} (score: ${c.prediction.score})
      `).join("\n")}

      Conduct the 3-agent debate:
      1. Factual Attacker: Focus on statistical decision flips and numerical evidence of bias.
      2. Narrative Auditor: Analyze intersectional and societal implications of the patterns.
      3. Fairness Judge: Synthesize both perspectives, give a verdict, severity score (0-100), and recommendations.
    `;

    const response = await callWithRetry(() =>
      getAI().models.generateContent({
        model: "gemini-2.0-flash-lite",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              attackerArg: { type: Type.STRING },
              auditorArg: { type: Type.STRING },
              judgeVerdict: { type: Type.STRING },
              severityScore: { type: Type.NUMBER },
              recommendations: { type: Type.STRING }
            },
            required: ["attackerArg", "auditorArg", "judgeVerdict", "severityScore", "recommendations"]
          }
        }
      })
    );

    return JSON.parse(response.text || "{}");
  }
};
