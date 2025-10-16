/// <reference types="vite/client" />
import type { RepoFile, FileContent, RepoContext } from '../../types/RepoGpt.types';

const GITHUB_API_BASE_URL = 'https://api.github.com';
const GITHUB_TOKEN = import.meta.env.VITE_GITHUB_API_TOKEN;

// Modern functional approach with closure for headers
const createGithubHeaders = () => ({
  'Accept': 'application/vnd.github.v3+json',
  ...(GITHUB_TOKEN && { 'Authorization': `token ${GITHUB_TOKEN}` })
});

// Individual functional services
export const getRepositoryContent = async (
  owner: string, 
  repo: string, 
  path: string = ''
): Promise<RepoFile[]> => {
  const url = `${GITHUB_API_BASE_URL}/repos/${owner}/${repo}/contents/${path}`;
  
  try {
    const response = await fetch(url, { headers: createGithubHeaders() });
    
    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return Array.isArray(data) ? data : [data];
  } catch (error) {
    console.error('Error fetching repository content:', error);
    throw error;
  }
};

export const getFileContent = async (
  owner: string, 
  repo: string, 
  path: string
): Promise<string> => {
  const url = `${GITHUB_API_BASE_URL}/repos/${owner}/${repo}/contents/${path}`;
  
  try {
    const response = await fetch(url, { headers: createGithubHeaders() });
    
    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    if (data.type === 'file' && data.content) {
      return atob(data.content);
    }
    
    throw new Error('Not a file or content not available');
  } catch (error) {
    console.error('Error fetching file content:', error);
    throw error;
  }
};

export const getRepositoryStructure = async (
  owner: string, 
  repo: string, 
  maxDepth: number = 3
): Promise<FileContent[]> => {
  const structure: FileContent[] = [];
  
  const fetchStructure = async (path: string = '', depth: number = 0): Promise<void> => {
    if (depth > maxDepth) return;
    
    try {
      const contents = await getRepositoryContent(owner, repo, path);
      
      for (const item of contents) {
        structure.push({
          path: item.path,
          content: '',
          size: item.size,
          type: item.type
        });
        
        if (item.type === 'dir' && depth < maxDepth) {
          await fetchStructure(item.path, depth + 1);
        }
      }
    } catch (error) {
      console.error(`Error fetching structure at path ${path}:`, error);
    }
  };
  
  await fetchStructure();
  return structure;
};

export const getRepositoryReadme = async (
  owner: string, 
  repo: string
): Promise<string> => {
  const readmeFiles = ['README.md', 'readme.md', 'README', 'readme'];
  
  for (const filename of readmeFiles) {
    try {
      return await getFileContent(owner, repo, filename);
    } catch {
      continue;
    }
  }
  
  return 'No README found';
};

export const getRepositoryContext = async (
  owner: string, 
  repo: string
): Promise<RepoContext> => {
  const url = `${GITHUB_API_BASE_URL}/repos/${owner}/${repo}`;
  
  try {
    const response = await fetch(url, { headers: createGithubHeaders() });
    
    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    
    return {
      owner: data.owner.login,
      name: data.name,
      description: data.description || '',
      language: data.language || '',
      stars: data.stargazers_count,
      defaultBranch: data.default_branch
    };
  } catch (error) {
    console.error('Error fetching repository context:', error);
    throw error;
  }
};

// Enhanced versions with retry and cache
export const getRepositoryContentWithRetry = async (
  owner: string,
  repo: string,
  path: string = '',
  maxRetries: number = 3
): Promise<RepoFile[]> => {
  let lastError: Error;
  
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await getRepositoryContent(owner, repo, path);
    } catch (error) {
      lastError = error as Error;
      if (attempt === maxRetries) throw lastError;
      
      // Exponential backoff
      const delay = Math.pow(2, attempt) * 1000;
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw lastError!;
};

// Simple cache for repository context
const contextCache = new Map<string, { data: RepoContext; expires: number }>();
export const getRepositoryContextCached = async (
  owner: string,
  repo: string,
  cacheTimeMs: number = 5 * 60 * 1000 // 5 minutes
): Promise<RepoContext> => {
  const key = `${owner}/${repo}`;
  const cached = contextCache.get(key);
  
  if (cached && cached.expires > Date.now()) {
    return cached.data;
  }
  
  const result = await getRepositoryContext(owner, repo);
  contextCache.set(key, {
    data: result,
    expires: Date.now() + cacheTimeMs
  });
  
  // Cleanup old entries
  if (contextCache.size > 100) {
    const oldestKey = contextCache.keys().next().value;
    if (oldestKey) contextCache.delete(oldestKey);
  }
  
  return result;
};

// Simple cache for README
const readmeCache = new Map<string, { data: string; expires: number }>();
export const getRepositoryReadmeCached = async (
  owner: string,
  repo: string,
  cacheTimeMs: number = 5 * 60 * 1000 // 5 minutes
): Promise<string> => {
  const key = `${owner}/${repo}`;
  const cached = readmeCache.get(key);
  
  if (cached && cached.expires > Date.now()) {
    return cached.data;
  }
  
  const result = await getRepositoryReadme(owner, repo);
  readmeCache.set(key, {
    data: result,
    expires: Date.now() + cacheTimeMs
  });
  
  // Cleanup old entries
  if (readmeCache.size > 100) {
    const oldestKey = readmeCache.keys().next().value;
    if (oldestKey) readmeCache.delete(oldestKey);
  }
  
  return result;
};