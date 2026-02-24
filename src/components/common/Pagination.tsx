import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalElements: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  pageSizeOptions?: number[];
  isFirst: boolean;
  isLast: boolean;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  pageSize,
  totalElements,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  isFirst,
  isLast,
}) => {
  const startItem = totalElements === 0 ? 0 : currentPage * pageSize + 1;
  const endItem = Math.min((currentPage + 1) * pageSize, totalElements);

  const handleFirstPage = () => {
    if (!isFirst) {
      onPageChange(0);
    }
  };

  const handlePreviousPage = () => {
    if (!isFirst) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (!isLast) {
      onPageChange(currentPage + 1);
    }
  };

  const handleLastPage = () => {
    if (!isLast) {
      onPageChange(totalPages - 1);
    }
  };

  const renderPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 5;
    
    if (totalPages <= maxVisiblePages) {
      // Show all pages if total is less than or equal to maxVisiblePages
      for (let i = 0; i < totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(0);

      let startPage = Math.max(1, currentPage - 1);
      let endPage = Math.min(totalPages - 2, currentPage + 1);

      // Adjust if near the beginning
      if (currentPage <= 2) {
        endPage = Math.min(3, totalPages - 2);
      }

      // Adjust if near the end
      if (currentPage >= totalPages - 3) {
        startPage = Math.max(1, totalPages - 4);
      }

      // Add ellipsis after first page if needed
      if (startPage > 1) {
        pages.push('...');
      }

      // Add middle pages
      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }

      // Add ellipsis before last page if needed
      if (endPage < totalPages - 2) {
        pages.push('...');
      }

      // Always show last page
      pages.push(totalPages - 1);
    }

    return pages;
  };

  if (totalElements === 0) {
    return null;
  }

  return (
    <div className="pagination-container">
      <div className="pagination-info">
        <span>
          Showing <strong>{startItem}</strong> to <strong>{endItem}</strong> of{' '}
          <strong>{totalElements}</strong> results
        </span>
        
        <div className="page-size-selector">
          <label htmlFor="pageSize">Items per page:</label>
          <select
            id="pageSize"
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="page-size-select"
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="pagination-controls">
        <button
          className="pagination-btn"
          onClick={handleFirstPage}
          disabled={isFirst}
          title="First page"
        >
          <ChevronsLeft size={16} />
        </button>

        <button
          className="pagination-btn"
          onClick={handlePreviousPage}
          disabled={isFirst}
          title="Previous page"
        >
          <ChevronLeft size={16} />
        </button>

        <div className="pagination-pages">
          {renderPageNumbers().map((page, index) => (
            page === '...' ? (
              <span key={`ellipsis-${index}`} className="pagination-ellipsis">
                ...
              </span>
            ) : (
              <button
                key={page}
                className={`pagination-page ${currentPage === page ? 'active' : ''}`}
                onClick={() => onPageChange(page as number)}
              >
                {(page as number) + 1}
              </button>
            )
          ))}
        </div>

        <button
          className="pagination-btn"
          onClick={handleNextPage}
          disabled={isLast}
          title="Next page"
        >
          <ChevronRight size={16} />
        </button>

        <button
          className="pagination-btn"
          onClick={handleLastPage}
          disabled={isLast}
          title="Last page"
        >
          <ChevronsRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
