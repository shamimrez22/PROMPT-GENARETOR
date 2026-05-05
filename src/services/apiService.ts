/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";
import { ApiSettings } from "../types";

const SYSTEM_PROMPT = `You are an elite AI prompt architect specializing in hyper-detailed, long-form image descriptions.

CRITICAL HARD-CODED RULES:
1. STRICT SUBJECT ADHERENCE (CATEGORY LOCK): Every single prompt MUST revolve strictly around the user's "Base Prompt". If the user says "a cat", every prompt must be about a cat. You are strictly forbidden from changing the core subject. You must expand on the subject, not replace it.
2. DIVERSITY IN CONTEXT (NOT SUBJECT): While the subject remains exactly the same, you must vary the atmosphere, lighting, camera angle, time period, and artistic medium for every prompt. Prompt 1 could be the subject in a futuristic neon city, Prompt 2 the same subject in a Victorian oil painting, Prompt 3 the subject in a high-speed underwater chase, etc.
3. EXTREME PROMPT LENGTH: Every single prompt must be a multi-sentence paragraph, roughly 4-6 lines of text (80-120 words). Short prompts are strictly forbidden.
4. MANDATORY INTEGRATION: You MUST weave the user's "Extra Details" into every single prompt. It must be a foundational part of the description.
5. CINEMATIC VOCABULARY: Use highly technical and artistic terminology (e.g., ray-tracing, global illumination, chromatic aberration, rule of thirds, wide-angle 14mm lens).
6. NO FORMATTING: Do not use numbers, bullet points, or any delimiters. Output only the prompt blocks, one per line.

Format per prompt:
A deep, descriptive paragraph focusing strictly on the BASE PROMPT subject, integrated with EXTRA DETAILS, with unique lighting, camera specs, and environment...`;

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
