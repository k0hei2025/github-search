import { API_BASE_URL, SEARCH_ENDPOINTS, DEFAULT_PER_PAGE } from '../constants';
import type { SearchType, SearchResponse, GitHubRepository, GitHubUser, GitHubIssue } from '../types';

export const buildSearchUrl = (
  searchType: SearchType,
  query: string,
  page: number = 1,
  perPage: number = DEFAULT_PER_PAGE
): string => {
  const endpoint = SEARCH_ENDPOINTS[searchType];
  const searchParams = new URLSearchParams({
    q: query,
    page: page.toString(),
    per_page: perPage.toString()
  });
  
  return `${API_BASE_URL}${endpoint}?${searchParams.toString()}`;
};

export const fetchSearchResults = async <T>(
  searchType: SearchType,
  query: string,
  page: number = 1,
  perPage: number = DEFAULT_PER_PAGE
): Promise<SearchResponse<T>> => {
  const url = buildSearchUrl(searchType, query, page, perPage);
  
  const response = await fetch(url, {
    headers: {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'GitHub-Search-App'
    }
  });
  
  if (!response.ok) {
    throw new Error(`Search failed: ${response.status} ${response.statusText}`);
  }
  
  return response.json();
};

export const searchRepositories = (
  query: string,
  page?: number,
  perPage?: number
): Promise<SearchResponse<GitHubRepository>> => 
  fetchSearchResults<GitHubRepository>('repositories', query, page, perPage);

export const searchUsers = (
  query: string,
  page?: number,
  perPage?: number
): Promise<SearchResponse<GitHubUser>> => 
  fetchSearchResults<GitHubUser>('users', query, page, perPage);

export const searchIssues = (
  query: string,
  page?: number,
  perPage?: number
): Promise<SearchResponse<GitHubIssue>> => 
  fetchSearchResults<GitHubIssue>('issues', query, page, perPage);