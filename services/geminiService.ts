
import { GoogleGenAI, Type } from "@google/genai";
import { Lead, OutreachCampaign } from "../types";

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    // Always use new GoogleGenAI({ apiKey: process.env.API_KEY }) as per guidelines
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async scoreLead(lead: Lead, campaign: OutreachCampaign): Promise<{ score: number; reasoning: string }> {
    const prompt = `
      Analyze the following LinkedIn lead for a B2B outreach campaign.
      
      Campaign Goals:
      - Target Industry: ${campaign.targetIndustry}
      - Target Roles: ${campaign.targetRoles.join(', ')}
      - Value Proposition: ${campaign.valueProp}

      Lead Profile:
      - Name: ${lead.name}
      - Title: ${lead.title}
      - Company: ${lead.company}
      - Industry: ${lead.industry}
      - Recent Activity: ${lead.recentActivity || 'None available'}
      - Summary: ${lead.profileSummary || 'None available'}

      Please provide a score from 0-100 based on 'Fit' (relevance to campaign) and 'Intent' (likelihood to respond based on activity).
      Explain your reasoning in 2-3 sentences.
    `;

    try {
      // Use gemini-3-pro-preview for complex reasoning tasks like scoring and analysis
      const response = await this.ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.NUMBER },
              reasoning: { type: Type.STRING }
            },
            required: ["score", "reasoning"]
          }
        }
      });

      // Extract generated text from the .text property and trim it before parsing
      const jsonStr = response.text.trim();
      const result = JSON.parse(jsonStr || '{"score":0, "reasoning": "Error processing"}');
      return result;
    } catch (error) {
      console.error("Gemini Scoring Error:", error);
      return { score: 0, reasoning: "AI Service Error" };
    }
  }

  async generateOutreach(lead: Lead, campaign: OutreachCampaign): Promise<string> {
    const prompt = `
      Create a highly personalized, non-salesy LinkedIn outreach message for this lead.
      
      Guidelines:
      1. DO NOT mention you are an AI or using automation.
      2. Reference a specific detail from their recent activity or profile summary to show you've done your research.
      3. Use a ${campaign.tone} tone.
      4. Aim for a "human-to-human" connection, not a pitch.
      5. The call to action should be low-friction (e.g., asking for an opinion or sharing a relevant resource).
      
      Lead Context:
      - Title: ${lead.title}
      - Company: ${lead.company}
      - Activity: ${lead.recentActivity || 'No recent posts'}
      - Summary: ${lead.profileSummary || 'Professional in ' + lead.industry}
      
      Campaign Context:
      - Our Value: ${campaign.valueProp}
    `;

    try {
      // Use gemini-3-pro-preview for complex text generation tasks
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: {
          temperature: 0.8,
        }
      });

      // Accessing text as a property on GenerateContentResponse
      return response.text || "I was looking at your work in " + lead.industry + " and would love to connect.";
    } catch (error) {
      console.error("Gemini Outreach Error:", error);
      return "Hi " + lead.name + ", I saw your profile and would love to connect.";
    }
  }
}

export const geminiService = new GeminiService();
