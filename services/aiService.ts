import { GoogleGenAI, Type } from "@google/genai";
import { Region, AiPrediction, CrimeData, ShapExplanation, CrimeCategory } from '../types';

// IMPORTANT: In a production environment, this key should be stored securely and not hardcoded.
// For this self-contained project, it's defined here to resolve the browser environment error.
const API_KEY = "AIzaSyBpEFHEHPxKjdmvvjzIZ0B2yiCP6sJnF7U";

const getTotalCrimes = (entry: CrimeData) => Object.values(entry.category_counts).reduce((sum, count) => sum + count, 0);

// This function provides a baseline prediction using simple trend analysis for the initial state.
export const getInitialPrediction = (region: Region, allCrimeData: CrimeData[]): AiPrediction => {
  const regionData = allCrimeData.filter(d => d.region === region).slice(-12);

  if (regionData.length < 6) {
      return {
          region,
          risk_level: 'Low',
          predicted_count_range: [5, 10],
          model: { name: 'Dynamic Trend Model', version: '0.2', last_trained: new Date().toISOString() },
          explanation: { human_explanation: 'Insufficient historical data for a reliable trend analysis.', feature_importance: [] }
      };
  }
  
  const last3Months = regionData.slice(-3);
  const last3MonthsTotal = last3Months.reduce((sum, d) => sum + getTotalCrimes(d), 0);
  const avgMonthly = last3MonthsTotal / last3Months.length;

  const previous3Months = regionData.slice(-6, -3);
  const previous3MonthsTotal = previous3Months.reduce((sum, d) => sum + getTotalCrimes(d), 0);
  const prevAvgMonthly = previous3Months.length > 0 ? previous3MonthsTotal / previous3Months.length : avgMonthly;
  
  let risk_level: 'Low' | 'Medium' | 'High' = 'Medium';
  if (avgMonthly > prevAvgMonthly * 1.2) {
      risk_level = 'High';
  } else if (avgMonthly < prevAvgMonthly * 0.9) {
      risk_level = 'Low';
  }
  
  const predicted_count_range: [number, number] = [Math.round(avgMonthly * 0.85), Math.round(avgMonthly * 1.15)];
  
  const prediction: AiPrediction = {
    region,
    risk_level,
    predicted_count_range,
    model: { name: 'Dynamic Trend Model', version: '0.2', last_trained: new Date().toISOString() },
    explanation: {
        human_explanation: 'Prediction based on a 3-month vs. 6-month rolling average comparison.',
        feature_importance: [
            { feature: '3-Month Trend', contribution: avgMonthly - prevAvgMonthly },
            { feature: 'Recent Monthly Average', contribution: avgMonthly },
        ]
    }
  };

  return prediction;
};

// This function calls the Gemini API to get a sophisticated prediction.
export const generatePredictionWithGemini = async (region: Region, allCrimeData: CrimeData[]): Promise<AiPrediction> => {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    
    const isCityAnalysis = region === Region.Pune;
    const regionData = allCrimeData.filter(d => d.region === region).slice(-12);
    
    // For city analysis, we can also include summary of sub-regions if available
    const regionalSummaries = isCityAnalysis 
        ? allCrimeData
            .filter(d => d.region !== Region.Pune && d.month === regionData[regionData.length - 1]?.month)
            .map(d => `${d.region}: ${getTotalCrimes(d)} crimes`)
            .join(', ')
        : '';
    
    const formattedData = regionData.map(d => 
        `Month: ${d.month}, Total Crimes: ${getTotalCrimes(d)}, Details: ${JSON.stringify(d.category_counts)}`
    ).join('\n');

    const schemaProperties: any = {
      risk_level: { type: Type.STRING, description: 'The overall crime risk level. Must be one of: "Low", "Medium", "High".' },
      predicted_count_range: {
        type: Type.ARRAY,
        description: 'The predicted minimum and maximum number of total crimes for the next 30 days.',
        items: { type: Type.NUMBER },
      },
      human_explanation: { type: Type.STRING, description: 'A concise, human-readable explanation of why you made this prediction, mentioning key trends or anomalies.' },
      feature_importance: {
        type: Type.ARRAY,
        description: 'A list of the top 3-4 factors that influenced the prediction, with a numerical score. Positive contribution means it increased predicted crime, negative means it decreased it.',
        items: {
          type: Type.OBJECT,
          properties: {
            feature: { type: Type.STRING, description: 'Name of the factor (e.g., "Rising trend in Theft", "Seasonal dip").' },
            contribution: { type: Type.NUMBER, description: 'Numerical impact score.' },
          },
        },
      },
    };

    if (isCityAnalysis) {
        schemaProperties.zone_analysis = {
            type: Type.OBJECT,
            description: "Analysis of the safest and most harmful sub-regions based on the provided data.",
            properties: {
                safest_zone: { type: Type.STRING, description: "The name of the sub-region with the lowest crime activity or best trend." },
                harmful_zone: { type: Type.STRING, description: "The name of the sub-region with the highest crime activity or worst trend." }
            }
        };
    }

    const schema = {
        type: Type.OBJECT,
        properties: schemaProperties,
        required: ["risk_level", "predicted_count_range", "human_explanation", "feature_importance"]
    };

    const prompt = `
Analyze the following historical crime data for the ${region} region in Pune, India. The data shows monthly crime counts by category for the last 12 months.
${isCityAnalysis ? `For context, here is a summary of the most recent month's data for sub-regions: ${regionalSummaries}.` : ''}

Historical Data for ${region}:
${formattedData}

Based on this data, provide a crime prediction for the next 30 days. Consider overall trends, seasonal patterns, and significant changes in specific crime categories.
${isCityAnalysis ? 'Additionally, based on all the data provided, identify the safest and most harmful sub-zones within the city.' : ''}
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: schema,
                systemInstruction: "You are a crime data analyst AI. Your task is to predict crime trends based on historical data. Provide a structured JSON response without any markdown formatting or extra text."
            }
        });

        const parsedJson = JSON.parse(response.text);

        return {
            region,
            risk_level: parsedJson.risk_level,
            predicted_count_range: parsedJson.predicted_count_range,
            model: { name: 'Gemini 2.5 Flash', version: '1.0', last_trained: new Date().toISOString() },
            explanation: {
                human_explanation: parsedJson.human_explanation,
                feature_importance: parsedJson.feature_importance,
            },
            zone_analysis: parsedJson.zone_analysis,
        };

    } catch (error) {
        console.error("Error calling Gemini API:", error);
        // Fallback to the initial prediction logic in case of an API error
        const fallbackPrediction = getInitialPrediction(region, allCrimeData);
        fallbackPrediction.explanation = {
            human_explanation: `Gemini API call failed. Falling back to basic trend analysis. Error: ${error instanceof Error ? error.message : 'Unknown Error'}`,
            feature_importance: [],
        };
        fallbackPrediction.model.name = "Fallback Trend Model";
        return fallbackPrediction;
    }
};