export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
};

export type RepoContext = {
  owner: string;
  name: string;
  description: string;
  language: string;
  stars: number;
  defaultBranch: string;
};

export type FileContent = {
  path: string;
  content: string;
  size: number;
  type: 'file' | 'dir';
};

export type RepoFile = {
  name: string;
  path: string;
  sha: string;
  size: number;
  url: string;
  type: 'file' | 'dir';
  content?: string;
};

export type ChatSession = {
  id: string;
  repoContext: RepoContext;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
};

export type OpenAIRequest = {
  messages: Array<{
    role: 'user' | 'assistant' | 'system';
    content: string;
  }>;
  model: string;
  temperature: number;
  max_tokens: number;
};

export type OpenAIResponse = {
  id: string;
  choices: Array<{
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
};

export type RepoAnalysisResult = {
  summary: string;
  mainTechnologies: string[];
  structure: string;
  keyFeatures: string[];
};