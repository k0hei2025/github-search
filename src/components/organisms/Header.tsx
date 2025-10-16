import { Link, useNavigate } from 'react-router-dom';
import { SearchBar } from '../molecules';
import styles from './Header.module.css';

type HeaderProps = {
  isHome?: boolean;
  showSearch?: boolean;
  searchQuery?: string;
  onSearch?: (query: string) => void;
};

const Header = ({ isHome = false, showSearch = false, searchQuery = '', onSearch }: HeaderProps) => {
  const navigate = useNavigate();

  const handleSearch = (query: string) => {
    if (onSearch) {
      onSearch(query);
    } else {
      navigate(`/search?q=${encodeURIComponent(query)}&type=repositories`);
    }
  };

  if (isHome) {
    return (
      <header className={styles.homeHeader}>
        <h1 className={styles.homeTitle}>GitHub Search</h1>
        <p className={styles.homeSubtitle}>
          Search millions of repositories, users, and issues on GitHub
        </p>
      </header>
    );
  }

  return (
    <header className={styles.header}>
      <div className={styles.headerContent}>
        <Link to="/" className={styles.logo}>
          🔍 GitHub Search
        </Link>
        
        {showSearch && (
          <div className={styles.searchContainer}>
            <SearchBar
              onSearch={handleSearch}
              initialValue={searchQuery}
            />
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;