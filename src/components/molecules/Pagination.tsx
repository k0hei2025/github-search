import styles from './Pagination.module.css';
import type { PaginationProps } from '../../types';

const Pagination = ({ currentPage, totalCount, perPage, onPageChange }: PaginationProps) => {
  const totalPages = Math.ceil(totalCount / perPage);
  const maxPagesToShow = 7;

  if (totalPages <= 1) return null;

  const getVisiblePages = (): (number | string)[] => {
    if (totalPages <= maxPagesToShow) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const pages: (number | string)[] = [];
    const halfRange = Math.floor(maxPagesToShow / 2);

    if (currentPage <= halfRange + 1) {
      for (let i = 1; i <= maxPagesToShow - 2; i++) {
        pages.push(i);
      }
      pages.push('...');
      pages.push(totalPages);
    } else if (currentPage >= totalPages - halfRange) {
      pages.push(1);
      pages.push('...');
      for (let i = totalPages - (maxPagesToShow - 3); i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      pages.push('...');
      for (let i = currentPage - halfRange + 1; i <= currentPage + halfRange - 1; i++) {
        pages.push(i);
      }
      pages.push('...');
      pages.push(totalPages);
    }

    return pages;
  };

  const visiblePages = getVisiblePages();
  const startItem = (currentPage - 1) * perPage + 1;
  const endItem = Math.min(currentPage * perPage, totalCount);

  return (
    <div className={styles.pagination}>
      <button
        className={styles.pageButton}
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        Previous
      </button>

      {visiblePages.map((page, index) => {
        if (page === '...') {
          return (
            <span key={`ellipsis-${index}`} className={styles.ellipsis}>
              ...
            </span>
          );
        }

        const pageNumber = page as number;
        const isActive = pageNumber === currentPage;
        const buttonClass = isActive
          ? `${styles.pageButton} ${styles.active}`
          : styles.pageButton;

        return (
          <button
            key={pageNumber}
            className={buttonClass}
            onClick={() => onPageChange(pageNumber)}
            disabled={isActive}
          >
            {pageNumber}
          </button>
        );
      })}

      <button
        className={styles.pageButton}
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        Next
      </button>

      <div className={styles.pageInfo}>
        {startItem}-{endItem} of {totalCount.toLocaleString()}
      </div>
    </div>
  );
};

export default Pagination;