export type ThreatLevel = "SAFE" | "SUSPICIOUS" | "CRITICAL";

export type LanguageMode = "en" | "hinglish" | "hi";

export interface SignalReasoning {
  id: string;
  flagName: string;
  detectedText: string;
  timestamp?: string;
  severity: "HIGH" | "MEDIUM" | "LOW";
  explanation: {
    en: string;
    hinglish: string;
    hi: string;
  };
  whySuspicious: {
    en: string;
    hinglish: string;
    hi: string;
  };
}

export interface ActionRecommendation {
  stepNumber: number;
  title: {
    en: string;
    hinglish: string;
    hi: string;
  };
  description: {
    en: string;
    hinglish: string;
    hi: string;
  };
  actionType: "CALL_1930" | "DISCONNECT_CALL" | "NO_TRANSFER" | "ALERT_FAMILY" | "VERIFY_POLICE";
  primary?: boolean;
}

export interface CounterfactualExplanation {
  baselineScore: number;
  deescalatedScore: number;
  deltaScore: number;
  primaryAggressors: string[];
  explanation: {
    en: string;
    hinglish: string;
    hi: string;
  };
}

export interface GenerativeGuidance {
  modelUsed: string;
  headline: {
    en: string;
    hinglish: string;
    hi: string;
  };
  paragraph: {
    en: string;
    hinglish: string;
    hi: string;
  };
  source: "on_device_qwen" | "on_device_synthesizer" | "edge_slm";
}

export interface CallAnalysisReport {
  id: string;
  callerName: string;
  phoneNumber: string;
  callDate: string;
  duration: string;
  overallScore: number; // 0 - 100
  threatLevel: ThreatLevel;
  carrierInfo?: string;
  
  // Weights: 60% NLP + 40% Voice Deepfake
  nlpScore: number;      // 0 - 100
  voiceScore: number;    // 0 - 100 (Deepfake synthetic likelihood)
  transcribedText?: string;
  archetype?: string;
  
  // Specific Manipulation Signals with Explainable Reasonings
  signals: SignalReasoning[];
  
  // Recommended immediate next steps
  recommendations: ActionRecommendation[];
  
  // Statutory reminder
  statutoryWarning: {
    en: string;
    hinglish: string;
    hi: string;
  };

  // Level 2: Counterfactual XAI Explanation
  counterfactual?: CounterfactualExplanation;

  // Level 3: Generative Compassionate Guidance
  generativeGuidance?: GenerativeGuidance;
}
