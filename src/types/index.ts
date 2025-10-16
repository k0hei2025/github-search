export type {
  GitHubUser,
  GitHubRepository,
  GitHubIssue,
  SearchType,
  SearchResponse,
  GitHubApiResponse,
  SearchFilters,
  SearchState
} from './github';

export type {
  ChatMessage,
  RepoContext,
  FileContent,
  RepoFile,
  ChatSession,
  OpenAIRequest,
  OpenAIResponse,
  RepoAnalysisResult
} from './RepoGpt.types';

export type ButtonVariant = 'primary' | 'secondary' | 'outline';

export type InputProps = {
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  disabled?: boolean;
  type?: 'text' | 'search';
};



export type ButtonProps = {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  type?: 'button' | 'submit';
};

export type PaginationProps = {
  currentPage: number;
  totalCount: number;
  perPage: number;
  onPageChange: (page: number) => void;
};