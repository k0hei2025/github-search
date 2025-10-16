import { useState } from 'react';
import { Button, Input } from '../atoms';
import styles from './SearchBar.module.css';

type SearchBarProps = {
  onSearch: (query: string) => void;
  initialValue?: string;
  isHome?: boolean;
  disabled?: boolean;
};

const SearchBar = ({ onSearch, initialValue = '', isHome = false, disabled = false }: SearchBarProps) => {
  const [searchQuery, setSearchQuery] = useState(initialValue);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim());
    }
  };

  const searchBarClass = isHome 
    ? `${styles.searchBar} ${styles.homeSearchBar}` 
    : styles.searchBar;

  return (
    <div className={searchBarClass}>
      <div className={styles.inputWrapper}>
        <Input
          type="search"
          placeholder={isHome ? "Search GitHub repositories, users, and issues..." : "Search..."}
          value={searchQuery}
          onChange={setSearchQuery}
          onSubmit={handleSearch}
          disabled={disabled}
        />
      </div>
      <Button
        onClick={handleSearch}
        disabled={disabled || !searchQuery.trim()}
        variant="primary"
      >
        Search
      </Button>
    </div>
  );
};

export default SearchBar;