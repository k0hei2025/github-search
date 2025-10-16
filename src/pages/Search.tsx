import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Header } from '../components/organisms';
import { FilterSidebar } from '../components/molecules';
import { SearchResults } from '../components/organisms';
import { HamburgerIcon } from '../components/atoms/HamburgerIcon/HamburgerIcon';
import { searchRepositories, searchUsers, searchIssues, getSearchTypeFromString } from '../utils';
import { DEFAULT_PER_PAGE } from '../constants';
import styles from './Search.module.css';
import type {  SearchType, SearchState } from '../types';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  const [searchState, setSearchState] = useState<SearchState>({
    isLoading: false,
    error: null,
    results: null,
    totalCount: 0,
    currentPage: 1,
    searchType: 'repositories',
    searchQuery: ''
  });

  const query = searchParams.get('q') || '';
  const type = getSearchTypeFromString(searchParams.get('type') || 'repositories');
  const page = parseInt(searchParams.get('page') || '1', 10);

  useEffect(() => {
    if (query) {
      performSearch(query, type, page);
    }
  }, [query, type, page]);

  const performSearch = async (searchQuery: string, searchType: SearchType, currentPage: number = 1) => {
    setSearchState(prev => ({
      ...prev,
      isLoading: true,
      error: null,
      searchQuery,
      searchType,
      currentPage
    }));

    try {
      let response;
      
      switch (searchType) {
        case 'repositories':
          response = await searchRepositories(searchQuery, currentPage, DEFAULT_PER_PAGE);
          break;
        case 'users':
          response = await searchUsers(searchQuery, currentPage, DEFAULT_PER_PAGE);
          break;
        case 'issues':
          response = await searchIssues(searchQuery, currentPage, DEFAULT_PER_PAGE);
          break;
        default:
          throw new Error('Invalid search type');
      }

      setSearchState(prev => ({
        ...prev,
        isLoading: false,
        results: response.items,
        totalCount: response.total_count
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred while searching';
      setSearchState(prev => ({
        ...prev,
        isLoading: false,
        error: errorMessage
      }));
    }
  };

  const handleSearch = (newQuery: string) => {
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.set('q', newQuery);
    newSearchParams.set('page', '1');
    setSearchParams(newSearchParams);
  };

  const handleTypeChange = (newType: SearchType) => {
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.set('type', newType);
    newSearchParams.set('page', '1');
    setSearchParams(newSearchParams);
  };

  const handlePageChange = (newPage: number) => {
    const newSearchParams = new URLSearchParams(searchParams);
    newSearchParams.set('page', newPage.toString());
    setSearchParams(newSearchParams);
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className={styles.search}>
      <Header 
        showSearch 
        searchQuery={query}
        onSearch={handleSearch}
      />
      
      <div className={styles.mobileHeader}>
        <HamburgerIcon 
          isOpen={isSidebarOpen}
          onClick={toggleSidebar}
        />
        <span className={styles.mobileTitle}>Search Results</span>
      </div>
      
      <main className={styles.main}>
        <FilterSidebar
          selectedType={type}
          onTypeChange={handleTypeChange}
          totalCount={searchState.totalCount}
          isSp={isSidebarOpen}
          onSpClose={closeSidebar}
        />
        
        <div className={styles.content}>
          <SearchResults
            results={searchState.results}
            searchType={searchState.searchType}
            searchQuery={searchState.searchQuery}
            totalCount={searchState.totalCount}
            currentPage={searchState.currentPage}
            perPage={DEFAULT_PER_PAGE}
            isLoading={searchState.isLoading}
            error={searchState.error}
            onPageChange={handlePageChange}
          />
        </div>
      </main>
    </div>
  );
};

export default Search;