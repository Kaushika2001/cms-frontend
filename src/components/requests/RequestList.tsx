import React, { useEffect, useState } from 'react';
import { CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import { useRequestStore, useCardStore } from '@/store';
import { ErrorMessage, Loading, StatusBadge } from '@/components/common';
import { maskCardNumber, formatExpiryDate } from '@/utils';

const RequestList: React.FC = () => {
  const { 
    requests,
    error: requestError, 
    createLoading,
    createActivationRequest, 
    createClosureRequest,
    fetchRequests,
    clearError: clearRequestError 
  } = useRequestStore();
  
  const {
    cards,
    loadingState,
    error: cardError,
    fetchCards,
    clearError: clearCardError
  } = useCardStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    fetchCards();
    fetchRequests();
  }, [fetchCards, fetchRequests]);

  const handleActivate = async (maskedCardId: string, cardNumber: string) => {
    console.log('=== Activation Request Debug ===');
    console.log('maskedCardId:', maskedCardId);
    console.log('cardNumber (masked):', cardNumber);
    console.log('Attempting to create activation request...');
    
    setLocalError(null);
    const result = await createActivationRequest(maskedCardId);
    
    console.log('Activation result:', result);
    if (result) {
      console.log('✅ Activation request created successfully');
      // Refresh data - button will automatically show "Pending"
      await fetchCards();
      await fetchRequests();
    } else {
      console.error('❌ FAILED: Could not create activation request');
      setLocalError('Failed to create activation request. Please try again.');
    }
  };

  const handleDeactivate = async (maskedCardId: string, cardNumber: string) => {
    console.log('=== Deactivation Request Debug ===');
    console.log('maskedCardId:', maskedCardId);
    console.log('cardNumber (masked):', cardNumber);
    console.log('Attempting to create deactivation request...');
    
    setLocalError(null);
    const result = await createClosureRequest(maskedCardId);
    
    console.log('Deactivation result:', result);
    if (result) {
      console.log('✅ Deactivation request created successfully');
      // Refresh data - button will automatically show "Pending"
      await fetchCards();
      await fetchRequests();
    } else {
      console.error('❌ FAILED: Could not create deactivation request');
      setLocalError('Failed to create deactivation request. Please try again.');
    }
  };

  const filteredCards = cards.filter((card) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      card.cardNumber.toLowerCase().includes(searchLower) ||
      card.cardStatusDescription.toLowerCase().includes(searchLower)
    );
  });

  // Get the latest relevant request for a card using maskedCardId
  const getLatestRequestType = (maskedCardId: string, cardStatus: string) => {
    // For inactive cards, look for activation requests
    // For active cards, look for deactivation requests
    const relevantType = (cardStatus === 'IACT' || cardStatus === 'DACT') ? 'ACTI' : 'CDCL';
    
    const relevantRequests = requests.filter(
      (req) => 
        req.maskedCardId === maskedCardId && 
        req.requestReasonCode === relevantType
    );
    
    if (relevantRequests.length === 0) return null;
    
    // Get the most recent request
    const latestRequest = relevantRequests.sort((a, b) => 
      new Date(b.createdTime).getTime() - new Date(a.createdTime).getTime()
    )[0];
    
    return latestRequest;
  };

  const error = requestError || cardError || localError;
  const clearError = () => {
    clearRequestError();
    clearCardError();
    setLocalError(null);
  };

  if (loadingState === 'loading' && cards.length === 0) {
    return <Loading message="Loading cards..." />;
  }

  return (
    <div className="request-list-container">
      <div className="request-list-header">
        <h1>Card Activation</h1>
      </div>

      {error && (
        <ErrorMessage
          message={error}
          onClose={clearError}
        />
      )}

      <div className="search-filter-bar">
        <input
          type="text"
          className="search-input"
          placeholder="Search by card number or status..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Card Number</th>
              <th>Expiry Date</th>
              <th>Credit Limit</th>
              <th>Available Credit</th>
              <th>Status</th>
              <th>Request Type</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredCards.length === 0 ? (
              <tr>
                <td colSpan={7} className="no-data">
                  {searchTerm ? 'No cards found' : 'No cards available'}
                </td>
              </tr>
            ) : (
              filteredCards.map((card) => (
                <tr key={card.maskedCardId}>
                  <td className="font-mono">{maskCardNumber(card.cardNumber)}</td>
                  <td>{formatExpiryDate(card.expiryDate)}</td>
                  <td>${card.creditLimit.toLocaleString()}</td>
                  <td>${card.availableCreditLimit.toLocaleString()}</td>
                  <td>
                    <StatusBadge
                      status={card.cardStatus}
                      description={card.cardStatusDescription}
                    />
                  </td>
                  <td>
                    {(() => {
                      const latestRequest = getLatestRequestType(card.maskedCardId, card.cardStatus);
                      if (!latestRequest) return <span className="text-muted">—</span>;
                      return (
                        <div style={{ fontSize: '0.875rem' }}>
                          <div style={{ fontWeight: '500' }}>
                            {latestRequest.requestReasonDescription}
                          </div>
                          <div style={{ color: '#64748b', fontSize: '0.8rem' }}>
                            {latestRequest.requestStatusDescription}
                          </div>
                        </div>
                      );
                    })()}
                  </td>
                  <td>
                    <div className="action-buttons">
                      {(card.cardStatus === 'IACT' || card.cardStatus === 'DACT') && (() => {
                        const latestRequest = getLatestRequestType(card.maskedCardId, card.cardStatus);
                        
                        if (latestRequest?.requestStatusCode === 'PEND') {
                          return (
                            <button
                              className="btn btn-warning btn-sm"
                              disabled
                              title="Activation request pending"
                            >
                              <Clock size={16} />
                              <span>Pending</span>
                            </button>
                          );
                        } else if (latestRequest?.requestStatusCode === 'RJCT') {
                          return (
                            <button
                              className="btn btn-danger btn-sm"
                              disabled
                              title="Activation request was rejected"
                            >
                              <AlertCircle size={16} />
                              <span>Rejected</span>
                            </button>
                          );
                        } else {
                          return (
                            <button
                              className="btn btn-success btn-sm"
                              onClick={() => handleActivate(card.maskedCardId, card.cardNumber)}
                              disabled={createLoading}
                              title="Activate Card"
                            >
                              <CheckCircle size={16} />
                              <span>Activate</span>
                            </button>
                          );
                        }
                      })()}
                      {card.cardStatus === 'CACT' && (() => {
                        const latestRequest = getLatestRequestType(card.maskedCardId, card.cardStatus);
                        
                        if (latestRequest?.requestStatusCode === 'PEND') {
                          return (
                            <button
                              className="btn btn-warning btn-sm"
                              disabled
                              title="Deactivation request pending"
                            >
                              <Clock size={16} />
                              <span>Pending</span>
                            </button>
                          );
                        } else if (latestRequest?.requestStatusCode === 'RJCT') {
                          return (
                            <button
                              className="btn btn-secondary btn-sm"
                              disabled
                              title="Deactivation request was rejected"
                            >
                              <AlertCircle size={16} />
                              <span>Rejected</span>
                            </button>
                          );
                        } else {
                          return (
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDeactivate(card.maskedCardId, card.cardNumber)}
                              disabled={createLoading}
                              title="Deactivate Card"
                            >
                              <XCircle size={16} />
                              <span>Deactivate</span>
                            </button>
                          );
                        }
                      })()}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RequestList;
