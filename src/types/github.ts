export type GitHubUser = {
  id: number;
  login: string;
  avatar_url: string;
  html_url: string;
  type: string;
  score: number;
};

export type GitHubRepository = {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  language: string | null;
  updated_at: string;
  owner: {
    login: string;
    avatar_url: string;
  };
  score: number;
};

export type GitHubIssue = {
  id: number;
  number: number;
  title: string;
  body: string | null;
  html_url: string;
  state: string;
  created_at: string;
  updated_at: string;
  user: {
    login: string;
    avatar_url: string;
  };
  repository_url: string;
  score: number;
};

export type SearchType = 'repositories' | 'users' | 'issues';

export type SearchResponse<T> = {
  total_count: number;
  incomplete_results: boolean;
  items: T[];
};

export type GitHubApiResponse = 
  | SearchResponse<GitHubRepository>
  | SearchResponse<GitHubUser>
  | SearchResponse<GitHubIssue>;

export type SearchFilters = {
  type: SearchType;
  query: string;
  page: number;
  perPage: number;
};

export type SearchState = {
  isLoading: boolean;
  error: string | null;
  results: GitHubRepository[] | GitHubUser[] | GitHubIssue[] | null;
  totalCount: number;
  currentPage: number;
  searchType: SearchType;
  searchQuery: string;
};