import { useNavigate } from 'react-router-dom';
import { Header } from '../components/organisms';
import { SearchBar } from '../components/molecules';
import styles from './Home.module.css';

const Home = () => {
  const navigate = useNavigate();

  const handleSearch = (query: string) => {
    navigate(`/search?q=${encodeURIComponent(query)}&type=repositories`);
  };

  return (
    <div className={styles.home}>
      <Header isHome />
      
      <main className={styles.main}>
        <div className={styles.searchContainer}>
          <h2 className={styles.searchTitle}>
            Search GitHub
          </h2>
          
          <SearchBar onSearch={handleSearch} isHome />
          
          <div className={styles.features}>
            <div className={styles.feature}>
              <div className={styles.featureIcon}>📚</div>
              <h3 className={styles.featureTitle}>Repositories</h3>
              <p className={styles.featureDescription}>
                Find open source projects and explore code from millions of repositories
              </p>
            </div>
            
            <div className={styles.feature}>
              <div className={styles.featureIcon}>👤</div>
              <h3 className={styles.featureTitle}>Users</h3>
              <p className={styles.featureDescription}>
                Discover developers and organizations from around the world
              </p>
            </div>
            
            <div className={styles.feature}>
              <div className={styles.featureIcon}>🐛</div>
              <h3 className={styles.featureTitle}>Issues</h3>
              <p className={styles.featureDescription}>
                Search through issues and discussions to find solutions
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Home;