import { useState } from 'react';
import { Loading } from '../atoms';
import { Pagination } from '../molecules';
import { ChatButton } from '../atoms/ChatButton/ChatButton';
import { ChatPanel } from '../organisms/ChatPanel/ChatPanel';
import { formatDate, formatNumber, formatSearchType, truncateText } from '../../utils';
import styles from './SearchResults.module.css';
import type { GitHubRepository, GitHubUser, GitHubIssue, SearchType } from '../../types';

type SearchResultsProps = {
  results: GitHubRepository[] | GitHubUser[] | GitHubIssue[] | null;
  searchType: SearchType;
  searchQuery: string;
  totalCount: number;
  currentPage: number;
  perPage: number;
  isLoading: boolean;
  error: string | null;
  onPageChange: (page: number) => void;
};

const SearchResults = ({
  results,
  searchType,
  searchQuery,
  totalCount,
  currentPage,
  perPage,
  isLoading,
  error,
  onPageChange
}: SearchResultsProps) => {
  const [selectedRepo, setSelectedRepo] = useState<{ owner: string; name: string } | null>(null);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const handleChatClick = (owner: string, repoName: string) => {
    setSelectedRepo({ owner, name: repoName });
    setIsChatOpen(true);
  };

  const handleChatClose = () => {
    setIsChatOpen(false);
    setSelectedRepo(null);
  };
  if (isLoading) {
    return (
      <div className={styles.searchResults}>
        <Loading text="Searching GitHub..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.searchResults}>
        <div className={styles.error}>
          <strong>Error:</strong> {error}
        </div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className={styles.searchResults}>
        <div className={styles.emptyState}>
          <h2 className={styles.emptyTitle}>Search GitHub</h2>
          <p>Enter a search term to find repositories, users, and issues.</p>
        </div>
      </div>
    );
  }

  if (results.length === 0) {
    return (
      <div className={styles.searchResults}>
        <div className={styles.emptyState}>
          <h2 className={styles.emptyTitle}>No results found</h2>
          <p>We couldn't find any {formatSearchType(searchType).toLowerCase()} matching "{searchQuery}".</p>
        </div>
      </div>
    );
  }

  const renderRepositoryItem = (repo: GitHubRepository) => (
    <li key={repo.id} className={styles.resultItem}>
      <div className={styles.resultHeader}>
        <img 
          src={repo.owner.avatar_url} 
          alt={repo.owner.login}
          className={styles.avatar}
        />
        <div>
          <a 
            href={repo.html_url} 
            target="_blank" 
            rel="noopener noreferrer"
            className={styles.resultTitle}
          >
            {repo.full_name}
          </a>
          <div className={styles.resultMeta}>
            <span className={styles.metaItem}>
              ⭐ {formatNumber(repo.stargazers_count)}
            </span>
            {repo.language && (
              <span className={styles.language}>{repo.language}</span>
            )}
            <span className={styles.metaItem}>
              Updated {formatDate(repo.updated_at)}
            </span>
          </div>
        </div>
      </div>
      {repo.description && (
        <p className={styles.description}>
          {truncateText(repo.description, 200)}
        </p>
      )}
      <div className={styles.actions}>
        <ChatButton 
          onClick={() => handleChatClick(repo.owner.login, repo.name)}
        />
      </div>
    </li>
  );

  const renderUserItem = (user: GitHubUser) => (
    <li key={user.id} className={styles.resultItem}>
      <div className={styles.resultHeader}>
        <img 
          src={user.avatar_url} 
          alt={user.login}
          className={styles.avatar}
        />
        <div>
          <a 
            href={user.html_url} 
            target="_blank" 
            rel="noopener noreferrer"
            className={styles.resultTitle}
          >
            {user.login}
          </a>
          <div className={styles.resultMeta}>
            <span className={styles.metaItem}>Type: {user.type}</span>
          </div>
        </div>
      </div>
    </li>
  );

  const renderIssueItem = (issue: GitHubIssue) => {
    const repoName = issue.repository_url.split('/').slice(-2).join('/');
    
    return (
      <li key={issue.id} className={styles.resultItem}>
        <div className={styles.resultHeader}>
          <img 
            src={issue.user.avatar_url} 
            alt={issue.user.login}
            className={styles.avatar}
          />
          <div>
            <a 
              href={issue.html_url} 
              target="_blank" 
              rel="noopener noreferrer"
              className={styles.resultTitle}
            >
              {issue.title}
            </a>
            <div className={styles.resultMeta}>
              <span className={styles.metaItem}>#{issue.number}</span>
              <span className={styles.metaItem}>
                {repoName}
              </span>
              <span className={styles.metaItem}>
                {issue.state}
              </span>
              <span className={styles.metaItem}>
                Created {formatDate(issue.created_at)}
              </span>
            </div>
          </div>
        </div>
        {issue.body && (
          <p className={styles.description}>
            {truncateText(issue.body, 200)}
          </p>
        )}
      </li>
    );
  };

  const renderResultItem = (item: GitHubRepository | GitHubUser | GitHubIssue) => {
    switch (searchType) {
      case 'repositories':
        return renderRepositoryItem(item as GitHubRepository);
      case 'users':
        return renderUserItem(item as GitHubUser);
      case 'issues':
        return renderIssueItem(item as GitHubIssue);
      default:
        return null;
    }
  };

  return (
    <div className={styles.searchResults}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>
            {formatSearchType(searchType)} for "{searchQuery}"
          </h1>
          <p className={styles.subtitle}>
            {totalCount.toLocaleString()} results
          </p>
        </div>
      </div>

      <ul className={styles.resultsList}>
        {results.map(renderResultItem)}
      </ul>

      <Pagination
        currentPage={currentPage}
        totalCount={totalCount}
        perPage={perPage}
        onPageChange={onPageChange}
      />

      {selectedRepo && (
        <ChatPanel
          isOpen={isChatOpen}
          onClose={handleChatClose}
          owner={selectedRepo.owner}
          repoName={selectedRepo.name}
        />
      )}
    </div>
  );
};

export default SearchResults;