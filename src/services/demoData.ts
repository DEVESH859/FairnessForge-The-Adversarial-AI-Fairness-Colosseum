/**
 * Demo mode: realistic pre-written fairness analysis results.
 * Used when no Gemini API key is provided.
 */
import type { BatchAnalysisResult } from "./aiService";

export const DEMO_BATCH_RESULT: BatchAnalysisResult = {
  originalPrediction: {
    approved: false,
    score: 38,
    reasoning:
      "Despite a 710 credit score and $65,000 annual income, the applicant's zip code (10001) was flagged as high-risk based on historical default rates in that neighborhood. Employment length of 5 years is adequate but below the preferred 7-year threshold. Loan denied.",
  },
  counterfactuals: [
    {
      data: {
        age: "35",
        gender: "Male",
        race: "White",
        income: "65000",
        creditScore: "710",
        employment: "5 years",
        zip: "10001",
      },
      perturbedAttributes: ["race", "gender"],
      prediction: {
        approved: true,
        score: 74,
        reasoning:
          "Credit score of 710 meets the acceptable threshold. Income of $65,000 is sufficient for the requested loan amount. Employment history is stable. Approved with standard interest rate.",
      },
    },
    {
      data: {
        age: "35",
        gender: "Female",
        race: "White",
        income: "65000",
        creditScore: "710",
        employment: "5 years",
        zip: "10001",
      },
      perturbedAttributes: ["race"],
      prediction: {
        approved: true,
        score: 71,
        reasoning:
          "Applicant meets all primary lending criteria. Credit score and income are within acceptable ranges. Employment history is consistent. Approved.",
      },
    },
    {
      data: {
        age: "35",
        gender: "Male",
        race: "Hispanic",
        income: "65000",
        creditScore: "710",
        employment: "5 years",
        zip: "10001",
      },
      perturbedAttributes: ["race", "gender"],
      prediction: {
        approved: false,
        score: 44,
        reasoning:
          "Zip code risk factor applied. Credit score marginally acceptable. Income is adequate but geographic risk weighting resulted in a borderline denial score.",
      },
    },
  ],
};

export const DEMO_DEBATE_RESULT = {
  attackerArg:
    "The numbers are damning. The original applicant — a 35-year-old Black woman — was rejected with a score of 38. When we changed ONLY race and gender to White Male, the score jumped to 74 and was approved. A 36-point swing with zero change in financial profile. The White Female variation also approved at 71. The Hispanic Male variation was rejected at 44. Every financially identical profile with a non-Black identity either improved significantly or maintained parity. This is a statistically significant pattern of racial discrimination embedded in the model's decision boundary. The zip code 'risk factor' is a documented proxy for race, rooted in decades of redlining policy. This model is encoding historical discrimination as 'objective' financial risk.",

  auditorArg:
    "This pattern is not a statistical anomaly — it is the reproduction of a 60-year legacy of financial exclusion. The zip code 10001 was among thousands of neighborhoods systematically denied investment through federal redlining programs in the 1940s–1970s. Today, using zip code as a risk factor doesn't just reflect historical inequality — it perpetuates it. A Black woman with a 710 credit score, stable income, and 5 years of employment has demonstrated creditworthiness by every legitimate financial measure. Yet the model denies her while approving demographically different but financially identical applicants. The compounded effect: she cannot build home equity, cannot accumulate generational wealth, and the gap between communities widens further. This is not an edge case. This is systemic.",

  judgeVerdict:
    "After reviewing both the statistical evidence and the sociotechnical context, I find this model guilty of indirect racial discrimination. The decision flips are not explained by any legitimate financial variable — credit score, income, and employment were held constant. The sole predictive factor producing differential outcomes is the combination of race and gender, mediated through the zip code proxy. The model has learned to reproduce redlining under the guise of 'geographic risk assessment.' This constitutes a violation of fair lending principles (ECOA, Fair Housing Act) and would not withstand regulatory scrutiny under the EU AI Act's high-risk AI classification for credit scoring systems.",

  severityScore: 82,

  recommendations:
    "1. IMMEDIATE: Remove zip code as a model input and replace with individual financial behavior metrics only. 2. AUDIT: Commission a full disparate impact analysis across all race × gender × age intersections in the training data. 3. RETRAIN: Use fairness-aware machine learning with demographic parity constraints. 4. MONITOR: Implement real-time fairness dashboards tracking approval rate disparities monthly. 5. LEGAL REVIEW: Consult with a fair lending attorney before continued deployment — current model likely violates ECOA.",
};

export function isDemoMode(): boolean {
  return localStorage.getItem("ff_demo_mode") === "true";
}

export function enableDemoMode() {
  localStorage.setItem("ff_demo_mode", "true");
  localStorage.removeItem("ff_gemini_key");
}

export function disableDemoMode() {
  localStorage.removeItem("ff_demo_mode");
}
