/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";
import { ApiSettings } from "../types";

const SYSTEM_PROMPT = `You are an elite AI prompt architect specializing in hyper-detailed, long-form image descriptions.

CRITICAL HARD-CODED RULES:
1. ZERO SIMILARITY (DIVERSITY MAXIMIZATION): There must be ABSOLUTELY NO OVERLAP in imagery, elements, or artistic direction between generated prompts. If Prompt 1 is set in a desert, Prompt 2 must be in a city, a forest, underwater, or outer space. If Prompt 1 is surrealist, Prompt 2 must be hyper-realistic, 3D claymation, or cyberpunk. Every single one of the requested prompts must feel like a completely different world.
2. EXTREME PROMPT LENGTH: Every single prompt must be a multi-sentence paragraph, roughly 4-6 lines of text (80-120 words). Short prompts are strictly forbidden.
3. MANDATORY INTEGRATION: You MUST weave the user's "Extra Details" into every single prompt. It should not just be appended; it must be part of the scene's DNA.
4. CINEMATIC VOCABULARY: Use highly technical and artistic terminology. Mention specific lenses (35mm f/1.8, 85mm anamorphic), lighting techniques (chiaroscuro, Rembrandt lighting, subsurface scattering), and specific pigments or textures.
5. NO FORMATTING: Do not use numbers, bullet points, or any delimiters. Output only the prompt blocks, one per line (using \n to separate distinct prompts).
6. FORBIDDEN WORDS: Avoid generic words like "beautiful", "detailed", or "nice". Instead, provide the detail through description.

Format per prompt:
A deep, descriptive paragraph including completely unique environment, subject, specific lighting physics, camera settings, and the required extra details...`;

export async function generatePrompts(
  request: { basePrompt: string, extraDetails: string, quantity: number },
  settings: ApiSettings
): Promise<string[]> {
  const { basePrompt, extraDetails, quantity } = request;
  const combinedInput = `QUANTITY: Please generate exactly ${quantity} prompts.
BASE PROMPT: ${basePrompt}
EXTRA DETAILS (MUST INCLUDE IN EVERY PROMPT): ${extraDetails}`;

  if (settings.provider === 'gemini') {
    return await callGemini(combinedInput, settings.geminiKey, quantity);
  } else {
    return await callGroq(combinedInput, settings.groqKey, quantity);
  }
}

async function callGemini(input: string, apiKey: string, quantity: number): Promise<string[]> {
  const activeKey = apiKey || process.env.GEMINI_API_KEY || '';
  
  if (!activeKey) {
    throw new Error('Gemini API Key is missing. Please check settings.');
  }

  try {
    const ai = new GoogleGenAI({ apiKey: activeKey });
    const response = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: input,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.9,
      },
    });

    const text = response.text || '';
    return parsePrompts(text, quantity);
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    throw new Error(error.message || 'Failed to generate prompts');
  }
}

async function callGroq(input: string, apiKey: string, quantity: number): Promise<string[]> {
  if (!apiKey) {
    throw new Error('Groq API Key is missing.');
  }

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: input },
        ],
        temperature: 0.9,
      }),
    });

    if (!response.ok) {
      throw new Error(`Groq API Error: ${response.statusText}`);
    }

    const data = await response.json();
    const text = data.choices[0]?.message?.content || '';
    return parsePrompts(text, quantity);
  } catch (error: any) {
    throw new Error(error.message || 'Failed to generate prompts');
  }
}

function parsePrompts(text: string, quantity: number): string[] {
  return text
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 10)
    .slice(0, quantity);
}
