import { formatSearchType } from '../../utils';
import styles from './FilterSidebar.module.css';
import type { SearchType } from '../../types';

type FilterSidebarProps = {
  selectedType: SearchType;
  onTypeChange: (type: SearchType) => void;
  totalCount?: number;
  isSp?: boolean;
  onSpClose?: () => void;
};

const FilterSidebar = ({ selectedType, onTypeChange, totalCount, isSp = false, onSpClose }: FilterSidebarProps) => {
  const searchTypes: SearchType[] = ['repositories', 'users', 'issues'];

  const handleTypeChange = (type: SearchType) => {
    onTypeChange(type);
    // Close sidebar on mobile after selection
    if (onSpClose && window.innerWidth <= 768) {
      onSpClose();
    }
  };

  // Always show sidebar on desktop, only control visibility on mobile
  const sidebarClass = isSp 
    ? `${styles.sidebar} ${styles.sidebarMobileOpen}` 
    : `${styles.sidebar} ${styles.sidebarMobileClosed}`;

  return (
    <>
      {isSp && <div className={styles.overlay} onClick={onSpClose}></div>}
      <aside className={sidebarClass}>
      <h2 className={styles.title}>Filters</h2>
      
      <div className={styles.filterGroup}>
        <span className={styles.filterLabel}>Search Type</span>
        {searchTypes.map((type) => {
          const isActive = selectedType === type;
          const optionClass = isActive 
            ? `${styles.filterOption} ${styles.active}` 
            : styles.filterOption;

          return (
            <div
              key={type}
              className={optionClass}
              onClick={() => handleTypeChange(type)}
            >
              <input
                type="radio"
                name="searchType"
                checked={isActive}
                onChange={() => handleTypeChange(type)}
              />
              <span>{formatSearchType(type)}</span>
              {isActive && totalCount !== undefined && (
                <span className={styles.count}>{totalCount.toLocaleString()}</span>
              )}
            </div>
          );
        })}
      </div>
    </aside>
    </>
  );
};

export default FilterSidebar;