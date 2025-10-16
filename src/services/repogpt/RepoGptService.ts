import type { ChatMessage, ChatSession, RepoAnalysisResult } from '../../types/RepoGpt.types';
import { 
  getRepositoryContext, 
  getRepositoryReadme, 
  getRepositoryStructure 
} from '../github/GithubContentService';
import { createChatCompletion, analyzeRepository } from '../openai/OpenAiService';

// Session store using closure for encapsulation
const createSessionStore = () => {
  const sessions = new Map<string, ChatSession>();
  const SESSION_TTL = 30 * 60 * 1000; // 30 minutes
  
  const cleanup = () => {
    const now = Date.now();
    for (const [id, session] of sessions) {
      if (now - session.updatedAt > SESSION_TTL) {
        sessions.delete(id);
      }
    }
  };
  
  // Auto-cleanup every 10 minutes
  setInterval(cleanup, 10 * 60 * 1000);
  
  return {
    set: (id: string, session: ChatSession) => sessions.set(id, session),
    get: (id: string) => sessions.get(id),
    delete: (id: string) => sessions.delete(id),
    getAll: () => Array.from(sessions.values()),
    cleanup
  };
};

// Global session store instance
const sessionStore = createSessionStore();

export const createChatSession = async (
  owner: string, 
  repoName: string
): Promise<ChatSession> => {
  const sessionId = `${owner}/${repoName}-${Date.now()}`;
  const repoContext = await getRepositoryContext(owner, repoName);
  
  const session: ChatSession = {
    id: sessionId,
    repoContext,
    messages: [],
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  
  sessionStore.set(sessionId, session);
  return session;
};

export const analyzeRepositoryContent = async (
  owner: string, 
  repoName: string
): Promise<RepoAnalysisResult> => {
  try {
    const [readme, structure] = await Promise.all([
      getRepositoryReadme(owner, repoName),
      getRepositoryStructure(owner, repoName, 2)
    ]);

    const structureText = structure
      .slice(0, 50) // Limit to first 50 files
      .map(file => `${file.type === 'dir' ? '📁' : '📄'} ${file.path}`)
      .join('\n');

    const analysisPrompt = `
Repository: ${owner}/${repoName}

README Content:
${readme.slice(0, 2000)} // Limit README content

File Structure:
${structureText}
`;

    const analysis = await analyzeRepository(analysisPrompt);
    
    // Parse the analysis response using modern functional approach
    const parseAnalysis = (text: string) => {
      const lines = text.split('\n');
      const summary = lines[0] || 'No summary available';
      
      const mainTechnologies = lines
        .filter(line => line.includes('technology') || line.includes('framework'))
        .map(line => line.trim());
        
      const keyFeatures = lines
        .filter(line => line.includes('feature') || line.includes('functionality'))
        .map(line => line.trim());
      
      return { summary, mainTechnologies, keyFeatures };
    };
    
    const { summary, mainTechnologies, keyFeatures } = parseAnalysis(analysis);

    return {
      summary,
      mainTechnologies,
      structure: structureText,
      keyFeatures
    };
  } catch (error) {
    console.error('Error analyzing repository:', error);
    throw error;
  }
};

export const sendMessage = async (
  sessionId: string, 
  message: string
): Promise<ChatMessage> => {
  const session = sessionStore.get(sessionId);
  if (!session) {
    throw new Error('Session not found');
  }

  const userMessage: ChatMessage = {
    id: `${sessionId}-${Date.now()}`,
    role: 'user',
    content: message,
    timestamp: Date.now()
  };

  session.messages.push(userMessage);

  // Create system prompt with repository context using template
  const createSystemPrompt = (repoContext: typeof session.repoContext) => 
    `You are a helpful assistant specialized in the ${repoContext.owner}/${repoContext.name} repository.
Repository details:
- Language: ${repoContext.language}
- Description: ${repoContext.description}
- Stars: ${repoContext.stars}

Answer questions about this repository's code, structure, and functionality. Be specific and refer to actual files when relevant.`;

  try {
    const response = await createChatCompletion(
      session.messages,
      createSystemPrompt(session.repoContext)
    );

    const assistantMessage: ChatMessage = {
      id: `${sessionId}-${Date.now()}-assistant`,
      role: 'assistant',
      content: response,
      timestamp: Date.now()
    };

    session.messages.push(assistantMessage);
    session.updatedAt = Date.now();
    
    // Update session in store
    sessionStore.set(sessionId, session);

    return assistantMessage;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

export const getSession = (sessionId: string): ChatSession | null => {
  return sessionStore.get(sessionId) || null;
};

export const getAllSessions = (): ChatSession[] => {
  return sessionStore.getAll();
};

export const deleteSession = (sessionId: string): boolean => {
  return sessionStore.delete(sessionId);
};

// Utility functions for session management
export const getSessionsByRepository = (owner: string, repoName: string): ChatSession[] => {
  return getAllSessions().filter(
    session => session.repoContext.owner === owner && session.repoContext.name === repoName
  );
};

export const cleanupExpiredSessions = (): void => {
  sessionStore.cleanup();
};

// Composable chat workflow
export const createChatWorkflow = (sessionId: string) => {
  return {
    sendMessage: (message: string) => sendMessage(sessionId, message),
    getSession: () => getSession(sessionId),
    deleteSession: () => deleteSession(sessionId)
  };
};

// Repository analysis with caching
const analysisCache = new Map<string, { result: RepoAnalysisResult; expires: number }>();
const ANALYSIS_CACHE_TTL = 60 * 60 * 1000; // 1 hour

export const analyzeRepositoryCached = async (
  owner: string, 
  repoName: string
): Promise<RepoAnalysisResult> => {
  const cacheKey = `${owner}/${repoName}`;
  const cached = analysisCache.get(cacheKey);
  
  if (cached && cached.expires > Date.now()) {
    return cached.result;
  }
  
  const result = await analyzeRepositoryContent(owner, repoName);
  analysisCache.set(cacheKey, {
    result,
    expires: Date.now() + ANALYSIS_CACHE_TTL
  });
  
  return result;
};