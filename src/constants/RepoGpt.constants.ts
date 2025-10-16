export const OPENAI_CONFIG = {
  MODEL: 'gpt-3.5-turbo',
  TEMPERATURE: 0.7,
  MAX_TOKENS: 1000,
  API_URL: 'https://api.openai.com/v1/chat/completions'
} as const;

export const GITHUB_CONFIG = {
  API_BASE_URL: 'https://api.github.com',
  MAX_REPO_DEPTH: 3,
  MAX_FILES_TO_ANALYZE: 50,
  README_CONTENT_LIMIT: 2000
} as const;

export const CHAT_CONFIG = {
  MAX_MESSAGE_LENGTH: 1000,
  SESSION_TIMEOUT_MS: 30 * 60 * 1000, // 30 minutes
  MAX_MESSAGES_PER_SESSION: 50
} as const;