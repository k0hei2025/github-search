// Modern functional exports
export { 
  createChatSession, 
  sendMessage, 
  getSession, 
  getAllSessions, 
  deleteSession,
  analyzeRepositoryContent,
  analyzeRepositoryCached,
  createChatWorkflow,
  getSessionsByRepository,
  cleanupExpiredSessions
} from './repogpt/RepoGptService';

export { 
  createChatCompletion, 
  analyzeRepository,
  createChatCompletionWithTokens,
  createStreamingChatCompletion,
  withTokenCounter,
  withStreamingResponse
} from './openai/OpenAiService';

export { 
  getRepositoryContent,
  getFileContent,
  getRepositoryStructure,
  getRepositoryReadme,
  getRepositoryContext,
  getRepositoryContentWithRetry,
  getRepositoryContextCached,
  getRepositoryReadmeCached,
  withRetry,
  withCache
} from './github/GithubContentService';