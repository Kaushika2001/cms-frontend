import React, { useEffect, useState } from 'react';
import { Eye, Edit, Check, Pause } from 'lucide-react';
import { useCardStore } from '@/store';
import { Card } from '@/types';
import { Loading, ErrorMessage, StatusBadge, Pagination } from '@/components/common';
import { formatCurrency, formatExpiryDate, maskCardNumber } from '@/utils';
import CardForm from './CardForm';
import CardDetails from './CardDetails';

const CardList: React.FC = () => {
  const {
    cards,
    paginatedCards,
    loadingState,
    error,
    fetchCards,
    fetchCardsPaginated,
    activateCard,
    deactivateCard,
    clearError,
  } = useCardStore();

  const [selectedCard, setSelectedCard] = useState<Card | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [usePagination] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    if (usePagination) {
      fetchCardsPaginated({ page: currentPage, pageSize });
    } else {
      fetchCards();
    }
  }, [usePagination, currentPage, pageSize, fetchCards, fetchCardsPaginated]);

  const handleCreateCard = () => {
    setSelectedCard(null);
    setIsFormOpen(true);
  };

  const handleEditCard = (card: Card) => {
    setSelectedCard(card);
    setIsFormOpen(true);
  };

  const handleViewCard = (card: Card) => {
    setSelectedCard(card);
    setIsDetailsOpen(true);
  };

  const handleActivate = async (cardNumber: string) => {
    await activateCard(cardNumber);
  };

  const handleDeactivate = async (cardNumber: string) => {
    await deactivateCard(cardNumber);
  };

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setSelectedCard(null);
    if (usePagination) {
      fetchCardsPaginated({ page: currentPage, pageSize });
    } else {
      fetchCards();
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(0); // Reset to first page when page size changes
  };

  // Use paginated data if available, otherwise use regular cards
  const displayCards = usePagination && paginatedCards ? paginatedCards.content : cards;

  const filteredCards = displayCards.filter((card) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      card.cardNumber.toLowerCase().includes(searchLower) ||
      card.cardStatus.toLowerCase().includes(searchLower) ||
      card.cardStatusDescription.toLowerCase().includes(searchLower)
    );
  });

  if (loadingState === 'loading' && displayCards.length === 0) {
    return <Loading message="Loading cards..." />;
  }

  return (
    <div className="card-list-container">
      <div className="card-list-header">
        <h1>Card Management</h1>
        <button className="btn btn-primary" onClick={handleCreateCard}>
          + Create Card
        </button>
      </div>

      {error && (
        <ErrorMessage
          message={error}
          onClose={clearError}
          onRetry={fetchCards}
        />
      )}

      <div className="search-filter-bar">
        <input
          type="text"
          className="search-input"
          placeholder="Search by card number, status..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="card-stats">
        <div className="stat-card">
          <div className="stat-label">Total Cards</div>
          <div className="stat-value">
            {usePagination && paginatedCards ? paginatedCards.totalElements : cards.length}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active</div>
          <div className="stat-value">
            {displayCards.filter((c) => c.cardStatus === 'CACT').length}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Inactive</div>
          <div className="stat-value">
            {displayCards.filter((c) => c.cardStatus === 'IACT').length}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Deactivated</div>
          <div className="stat-value">
            {displayCards.filter((c) => c.cardStatus === 'DACT').length}
          </div>
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Card Number</th>
              <th>Expiry Date</th>
              <th>Status</th>
              <th>Credit Limit</th>
              <th>Available Credit</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCards.length === 0 ? (
              <tr>
                <td colSpan={6} className="no-data">
                  {searchTerm ? 'No cards found' : 'No cards available'}
                </td>
              </tr>
            ) : (
              filteredCards.map((card) => (
                <tr key={card.cardNumber}>
                  <td className="font-mono">{maskCardNumber(card.cardNumber)}</td>
                  <td>{formatExpiryDate(card.expiryDate)}</td>
                  <td>
                    <StatusBadge
                      status={card.cardStatus}
                      description={card.cardStatusDescription}
                    />
                  </td>
                  <td>{formatCurrency(card.creditLimit)}</td>
                  <td>{formatCurrency(card.availableCreditLimit)}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-icon"
                        onClick={() => handleViewCard(card)}
                        title="View Details"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        className="btn-icon"
                        onClick={() => handleEditCard(card)}
                        title="Edit"
                      >
                        <Edit size={16} />
                      </button>
                      {card.cardStatus === 'IACT' && (
                        <button
                          className="btn-icon btn-success"
                          onClick={() => handleActivate(card.cardNumber)}
                          title="Activate"
                        >
                          <Check size={16} />
                        </button>
                      )}
                      {card.cardStatus === 'CACT' && (
                        <button
                          className="btn-icon btn-warning"
                          onClick={() => handleDeactivate(card.cardNumber)}
                          title="Deactivate"
                        >
                          <Pause size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {usePagination && paginatedCards && (
        <Pagination
          currentPage={paginatedCards.page}
          totalPages={paginatedCards.totalPages}
          pageSize={pageSize}
          totalElements={paginatedCards.totalElements}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          isFirst={paginatedCards.first}
          isLast={paginatedCards.last}
        />
      )}

      {isDetailsOpen && selectedCard && (
        <CardDetails
          card={selectedCard}
          onClose={() => setIsDetailsOpen(false)}
          onEdit={() => {
            setIsDetailsOpen(false);
            setIsFormOpen(true);
          }}
        />
      )}

      {isFormOpen && (
        <CardForm
          card={selectedCard}
          onClose={() => setIsFormOpen(false)}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
  );
};

export default CardList;
