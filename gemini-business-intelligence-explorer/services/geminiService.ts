
import { GoogleGenAI, Type } from "@google/genai";
import type { Company, CompanyDetails, GeolocationPosition, Review, MarketInsights, CompetitiveAnalysisReport } from '../types';
import { REPUTABLE_WEBSITES } from "../constants";

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Extracts a JSON object from a string, which might be wrapped in markdown code blocks.
 * @param text The text to extract JSON from.
 * @returns The cleaned JSON string.
 */
function extractJson(text: string): string {
    const match = text.match(/```(json)?\n?([\s\S]*?)\n?```/);
    if (match && match[2]) {
        return match[2].trim();
    }
    return text.trim();
}


export async function findBusinesses(
    location: string,
    domain: string,
    userLocation: GeolocationPosition | null
): Promise<Company[]> {
    const prompt = `Provide a comprehensive list of as many companies as possible related to "${domain || 'any industry'}" near "${location}". Be thorough and return a large list if many exist.`;

    const config: any = {
        tools: [{ googleMaps: {} }],
    };

    if (userLocation) {
        config.toolConfig = {
            retrievalConfig: {
                latLng: {
                    latitude: userLocation.coords.latitude,
                    longitude: userLocation.coords.longitude
                }
            }
        };
    }
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config,
        });

        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const companies: Company[] = groundingChunks
            .filter((chunk: any) => chunk.maps)
            .map((chunk: any) => {
                const reviews: Review[] = (chunk.maps?.placeAnswerSources?.reviewSnippets || [])
                    .map((snippet: any) => ({
                        text: snippet.text,
                        author: snippet.author,
                    }))
                    .filter((review: Review) => review.text && review.author); // Ensure review is valid
                
                return {
                    title: chunk.maps.title,
                    uri: chunk.maps.uri,
                    reviews: reviews.length > 0 ? reviews : undefined,
                };
            });
        
        return companies;

    } catch (error) {
        console.error("Error finding businesses:", error);
        throw new Error("Failed to fetch business data. Please check your query and try again.");
    }
}

export async function getCompanyDetails(
    companyName: string, 
    location: string = ''
): Promise<CompanyDetails> {
    const locationInstruction = location.trim()
        ? `The user is interested in the company's presence near "${location}". Focus on that specific area if possible, otherwise use the company's main headquarters.`
        : `First, determine the primary headquarters location for "${companyName}", then generate the report based on that location.`;
    
    const prompt = `
Act as a business analyst. Generate a detailed report for "${companyName}".
${locationInstruction}
Prioritize information from these reputable websites: ${REPUTABLE_WEBSITES.join(', ')}.

The report should cover:
- A brief company overview.
- Key business information (products, services, market).
- A summary of relevant recent news.

Also, find the company's stock ticker if public, and a URL for a representative photo (like a storefront or logo).

Respond ONLY with a valid JSON object. Do not include any other text before or after the JSON. The JSON object must match this exact structure:
{
  "summary": "A detailed summary of the company...",
  "ticker": "The stock ticker, or 'N/A' if not applicable.",
  "photoUrl": "A direct URL to a representative image."
}
`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
            },
        });
        
        const jsonText = extractJson(response.text);
        const details = JSON.parse(jsonText);
        
        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const sources = groundingChunks
            .filter((chunk: any) => chunk.web)
            .map((chunk: any) => ({
                title: chunk.web.title,
                uri: chunk.web.uri,
            }));

        return { 
            summary: details.summary,
            ticker: details.ticker !== 'N/A' ? details.ticker : undefined,
            photoUrl: details.photoUrl,
            sources,
        };
    } catch (error) {
        console.error("Error getting company details:", error);
        throw new Error("Failed to fetch company details. The company may not be publicly listed or recent data is unavailable.");
    }
}

export async function getMarketInsights(location: string, domain: string): Promise<MarketInsights> {
    const prompt = `Act as a succinct market research analyst. Based on public web data, provide a brief market analysis for the '${domain}' market in '${location}'. 
    
    The analysis should highlight key trends, potential opportunities for new businesses or investors, and notable risks or challenges in that specific market. 
    
    Respond ONLY with a valid JSON object. Do not include any other text before or after the JSON. The JSON object must match this exact structure:
    {
      "summary": "A brief overview of the market.",
      "trends": ["An array of key market trends."],
      "opportunities": ["An array of potential opportunities."],
      "risks": ["An array of notable risks or challenges."]
    }
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
            },
        });

        const jsonText = extractJson(response.text);
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Error getting market insights:", error);
        throw new Error("Failed to fetch market insights. Please try a different query.");
    }
}

export async function getCompetitiveAnalysis(location: string, domain: string): Promise<CompetitiveAnalysisReport> {
    const prompt = `
        Act as a market analyst. Provide a competitive landscape analysis for the market described by '${domain}' in '${location}'.
        Identify the key players, even if they aren't physically located right in the center of the location but serve the area.
        Describe the market saturation, identify potential market gaps, and list 3-5 major competitors with a brief one-sentence description of each.
        
        Respond ONLY with a valid JSON object. Do not include any other text before or after the JSON. The JSON object must match this exact structure:
        {
          "summary": "A summary of the competitive landscape.",
          "marketSaturation": "A description of the market saturation level.",
          "marketGaps": ["An array of potential market gaps."],
          "keyPlayers": [
            { "name": "Competitor Name 1", "description": "A brief description." },
            { "name": "Competitor Name 2", "description": "A brief description." }
          ]
        }
    `;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                tools: [{ googleSearch: {} }],
            }
        });
        const jsonText = extractJson(response.text);
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Error getting competitive analysis:", error);
        throw new Error("Failed to generate a competitive analysis for this market.");
    }
}