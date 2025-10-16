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

// Composable higher-order functions for common patterns
export const withRetry = <Args extends ReadonlyArray<string | number | boolean | object>, R>(
  fn: (...args: Args) => Promise<R>,
  maxRetries: number = 3
) => {
  return async (...args: Args): Promise<R> => {
    let lastError: Error;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await fn(...args);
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
};

export const withCache = <Args extends ReadonlyArray<string | number | boolean | object>, R>(
  fn: (...args: Args) => Promise<R>,
  cacheTimeMs: number = 5 * 60 * 1000 // 5 minutes
) => {
  const cache = new Map<string, { data: R; expires: number }>();
  
  return async (...args: Args): Promise<R> => {
    const key = JSON.stringify(args);
    const cached = cache.get(key);
    
    if (cached && cached.expires > Date.now()) {
      return cached.data;
    }
    
    const result = await fn(...args);
    cache.set(key, {
      data: result,
      expires: Date.now() + cacheTimeMs
    });
    
    // Cleanup old entries
    if (cache.size > 100) {
      const oldestKey = cache.keys().next().value;
      cache.delete(oldestKey);
    }
    
    return result;
  };
};

// Enhanced versions with retry and cache
export const getRepositoryContentWithRetry = withRetry(getRepositoryContent);
export const getRepositoryContextCached = withCache(getRepositoryContext);
export const getRepositoryReadmeCached = withCache(getRepositoryReadme);