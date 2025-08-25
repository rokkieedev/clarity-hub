
import { GoogleGenAI, Type } from "@google/genai";
import { SentimentAnalysisResult, PriorityLevel, FeedbackCategory, Team, Emotion, FeedbackItem } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    languageCode: {
      type: Type.STRING,
      description: 'The two-letter ISO 639-1 code for the detected language of the feedback (e.g., "en", "es", "fr").',
    },
    emotion: {
      type: Type.STRING,
      description: `Classify the emotion. Must be one of: "${Object.values(Emotion).join('", "')}". Urgency is for time-sensitive requests. Anger for frustration. Confusion for questions.`,
      enum: Object.values(Emotion),
    },
    priority: {
      type: Type.STRING,
      description: 'The urgency for a human agent. Must be "Critical", "High", "Medium", or "Low".',
      enum: Object.values(PriorityLevel),
    },
    summary: {
      type: Type.STRING,
      description: 'A concise one-sentence summary of the customer\'s issue.',
    },
    category: {
      type: Type.STRING,
      description: 'Categorize the feedback. Must be "Issue", "Suggestion", "Question", or "Positive Feedback". Suggestions are ideas for new features or improvements.',
      enum: Object.values(FeedbackCategory),
    },
    keywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'An array of 2-3 short, relevant keywords from the text (e.g., "payment", "login error", "UI bug").',
    },
    topic: {
        type: Type.STRING,
        description: 'A short, specific topic tag for clustering (e.g., "Payment Issue", "UI Bug", "Slow Delivery").'
    },
    isVip: {
        type: Type.BOOLEAN,
        description: 'True if the user sounds like a high-value or enterprise customer (e.g., mentions "my whole team", "enterprise plan").'
    },
    escalationRisk: {
        type: Type.BOOLEAN,
        description: 'True if the user uses threatening language (e.g., "I will cancel", "switching to competitor", "report this").'
    },
    humanReviewRequired: {
        type: Type.BOOLEAN,
        description: 'True if the feedback is Critical priority AND has an Anger or Urgency emotion. This flags it for immediate supervisor review.'
    }
  },
  required: ['languageCode', 'emotion', 'priority', 'summary', 'category', 'keywords', 'topic', 'isVip', 'escalationRisk', 'humanReviewRequired'],
};

const teamAssignmentSchema = {
    type: Type.OBJECT,
    properties: {
        team: {
            type: Type.STRING,
            description: `The single most appropriate team to handle this feedback. Must be one of: "${Object.values(Team).join('", "')}".`,
            enum: Object.values(Team),
        },
        technicalSummary: {
            type: Type.STRING,
            description: 'A very brief, technical summary for the assigned team. Example: "User reports 500 error on /api/v2/users when uploading images >5MB".'
        }
    },
    required: ['team', 'technicalSummary']
};


export async function analyzeFeedback(text: string): Promise<SentimentAnalysisResult> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze the following customer feedback. First, identify the language and provide its two-letter ISO 639-1 code. Then, provide a detailed analysis based on the schema. Determine the emotion, priority, summary, category, keywords, and a specific topic. Also, determine if the user sounds like a VIP, if there's an escalation risk based on their language, and if the ticket requires immediate human review (Critical priority with Anger/Urgency). Critical priority is for service-breaking issues, significant financial loss, or security risks. High priority is for issues significantly impacting user experience. Feedback: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
      },
    });

    const jsonString = response.text.trim();
    const result = JSON.parse(jsonString);
    
    // --- Data Validation ---
    if (!result.languageCode || typeof result.languageCode !== 'string' || result.languageCode.length !== 2) {
      result.languageCode = 'en';
    }
    if (!Object.values(Emotion).includes(result.emotion)) {
      result.emotion = Emotion.Neutral;
    }
    if (!Object.values(PriorityLevel).includes(result.priority)) {
      result.priority = PriorityLevel.Medium;
    }
    if (!Object.values(FeedbackCategory).includes(result.category)) {
      result.category = FeedbackCategory.Issue;
    }
    if (!Array.isArray(result.keywords)) {
        result.keywords = [];
    }
    result.isVip = result.isVip ?? false;
    result.escalationRisk = result.escalationRisk ?? false;
    result.humanReviewRequired = result.humanReviewRequired ?? false;


    return result as SentimentAnalysisResult;
  } catch (error) {
    console.error("Error analyzing feedback with Gemini:", error);
    let errorMessage = "Failed to analyze feedback. Please check the API key and network connection.";
    if (error instanceof Error && error.message) {
        try {
            const parsedError = JSON.parse(error.message);
            if (parsedError?.error?.message) {
                errorMessage = `Gemini API Error: ${parsedError.error.message}`;
            }
        } catch (e) {
            if (!error.message.includes('fetch')) {
               errorMessage = error.message;
            }
        }
    }
    throw new Error(errorMessage);
  }
}

export async function getChatbotResponse(item: FeedbackItem): Promise<string> {
  try {
     let systemInstruction = `You are a helpful and empathetic customer support chatbot. Your goal is to provide a clear, concise, and friendly initial response to a customer's issue. Keep your response under 100 words. The customer's message is in the language with code '${item.languageCode}', so please respond in that same language.`;
  
      if (item.emotion === Emotion.Anger || item.emotion === Emotion.Urgency || item.priority === PriorityLevel.Critical || item.priority === PriorityLevel.High) {
          systemInstruction = `You are a senior support specialist chatbot. The customer is very frustrated or has an urgent issue. Your primary goal is to de-escalate the situation. Be extremely empathetic and apologetic. Acknowledge their frustration. Provide a clear, polite, and reassuring response. Suggest one or two concrete next steps or link to a relevant FAQ if possible (e.g., "you can check status at [link]"). Do NOT make promises you can't keep. Keep the response concise. The customer's message is in the language with code '${item.languageCode}', so you MUST respond in that same language.`;
      }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: item.text,
      config: {
        systemInstruction: systemInstruction,
      },
    });
    
    return response.text;
  } catch (error) {
    console.error("Error getting chatbot response from Gemini:", error);
    throw new Error("Failed to get a chatbot response. Please try again later.");
  }
}


export async function assignTeamAndSummarize(text: string): Promise<{ team: Team; technicalSummary: string }> {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Based on the following customer feedback, assign the most relevant team and create a brief technical summary for them. The summary should be in English.
            Available teams:
            - ${Team.Development}: For bugs, errors, performance issues, crashes.
            - ${Team.UIUX}: For design suggestions, layout problems, confusing interfaces, feature requests.
            - ${Team.Billing}: For payment issues, subscription questions, invoices.
            - ${Team.API}: For API errors, integration problems, SDK issues.
            - ${Team.General}: For general questions, positive feedback, or if no other team fits.
            
            Feedback: "${text}"`,
            config: {
                responseMimeType: "application/json",
                responseSchema: teamAssignmentSchema,
            },
        });

        const jsonString = response.text.trim();
        const result = JSON.parse(jsonString);

        if (!Object.values(Team).includes(result.team)) {
            console.warn(`API returned an invalid team: ${result.team}. Defaulting to General.`);
            result.team = Team.General;
        }

        return result as { team: Team; technicalSummary: string };

    } catch (error) {
        console.error("Error assigning team with Gemini:", error);
        throw new Error("Failed to assign team. Please try again.");
    }
}

export async function summarizeTopIssues(feedbackItems: string[]): Promise<string> {
    if (feedbackItems.length === 0) {
        return "No high-priority issues detected. All systems are looking good.";
    }

    const prompt = `
    Analyze the following high-priority customer feedback items. Identify the top 3-5 recurring themes or critical issues.
    Provide a concise, bullet-pointed summary in English. Focus on the core problems being reported.
    For each bullet point, start with a clear topic (e.g., "Payment Failures:", "API Errors:").
    
    Feedback items:
    ${feedbackItems.map(text => `- "${text}"`).join('\n')}
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
             config: {
                temperature: 0.2, // Lower temperature for more factual summary
             }
        });
        return response.text;
    } catch (error) {
        console.error("Error summarizing top issues with Gemini:", error);
        throw new Error("Failed to generate top issues summary.");
    }
}
