/// <reference types="vite/client" />
import type { OpenAIRequest, OpenAIResponse, ChatMessage } from '../../types/RepoGpt.types';

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

// Modern functional approach with configuration
const createOpenAiConfig = () => ({
  model: 'gpt-3.5-turbo',
  temperature: 0.7,
  maxTokens: 1000,
  apiUrl: OPENAI_API_URL,
  apiKey: OPENAI_API_KEY
});

export const createChatCompletion = async (
  messages: ChatMessage[], 
  systemPrompt: string,
  config = createOpenAiConfig()
): Promise<string> => {
  const formattedMessages: { role: 'user' | 'assistant' | 'system'; content: string }[] = [
    { role: 'system', content: systemPrompt },
    ...messages.map(msg => ({
      role: msg.role as 'user' | 'assistant' | 'system',
      content: msg.content
    }))
  ];

  const requestBody: OpenAIRequest = {
    messages: formattedMessages,
    model: config.model,
    temperature: config.temperature,
    max_tokens: config.maxTokens
  };

  try {
    const response = await fetch(config.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${config.apiKey}`
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
    }

    const data: OpenAIResponse = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error('OpenAI API error:', error);
    throw error;
  }
};

export const analyzeRepository = async (
  repoContent: string,
  config = createOpenAiConfig()
): Promise<string> => {
  const systemPrompt = `You are a helpful assistant that analyzes GitHub repositories. 
  Based on the repository content provided, give insightful analysis about:
  - The main purpose and functionality
  - Key technologies and frameworks used
  - Code structure and architecture
  - Notable features or patterns
  Keep responses concise and developer-focused.`;

  const messages: ChatMessage[] = [{
    id: '1',
    role: 'user',
    content: `Please analyze this repository content:\n\n${repoContent}`,
    timestamp: Date.now()
  }];

  return createChatCompletion(messages, systemPrompt, config);
};

// Higher-order functions for common patterns
export const withStreamingResponse = (
  fn: typeof createChatCompletion
) => {
  return async (
    messages: ChatMessage[], 
    systemPrompt: string, 
  ): Promise<string> => {
    // For future streaming implementation
    return fn(messages, systemPrompt);
  };
};

export const withTokenCounter = (
  fn: typeof createChatCompletion
) => {
  return async (
    messages: ChatMessage[], 
    systemPrompt: string
  ): Promise<{ response: string; tokenUsage: { prompt: number; completion: number; total: number } }> => {
    // Simple token estimation (rough)
    const estimateTokens = (text: string) => Math.ceil(text.length / 4);
    
    const promptTokens = estimateTokens(systemPrompt + messages.map(m => m.content).join(''));
    const response = await fn(messages, systemPrompt);
    const completionTokens = estimateTokens(response);
    
    return {
      response,
      tokenUsage: {
        prompt: promptTokens,
        completion: completionTokens,
        total: promptTokens + completionTokens
      }
    };
  };
};

// Enhanced versions
export const createChatCompletionWithTokens = withTokenCounter(createChatCompletion);
export const createStreamingChatCompletion = withStreamingResponse(createChatCompletion);