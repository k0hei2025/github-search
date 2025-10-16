export const API_BASE_URL = 'https://api.github.com';

export const SEARCH_ENDPOINTS = {
  repositories: '/search/repositories',
  users: '/search/users',
  issues: '/search/issues'
} as const;

export const DEFAULT_PER_PAGE = 10;
export const MAX_PER_PAGE = 100;
export const DEFAULT_PAGE = 1;

export const SEARCH_TYPES = {
  REPOSITORIES: 'repositories',
  USERS: 'users',
  ISSUES: 'issues'
} as const;