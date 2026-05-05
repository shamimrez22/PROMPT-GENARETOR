/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ApiProvider = 'gemini' | 'groq';

export interface ApiSettings {
  provider: ApiProvider;
  geminiKey: string;
  groqKey: string;
}

export interface PromptResult {
  id: string;
  text: string;
}

export interface PromptRequest {
  basePrompt: string;
  extraDetails: string;
  quantity: number;
}
