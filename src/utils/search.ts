import type { SearchType } from '../types';

export const formatSearchType = (searchType: SearchType): string => {
  const typeMap = {
    repositories: 'Repositories',
    users: 'Users',
    issues: 'Issues'
  };
  return typeMap[searchType];
};

export const getSearchTypeFromString = (type: string): SearchType => {
  const validTypes: SearchType[] = ['repositories', 'users', 'issues'];
  return validTypes.includes(type as SearchType) ? (type as SearchType) : 'repositories';
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

export const formatNumber = (num: number): string => {
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}K`;
  }
  return num.toString();
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};