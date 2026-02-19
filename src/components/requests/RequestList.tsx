import React, { useEffect, useState } from 'react';
import { useRequestStore } from '@/store';
import { CardRequest } from '@/types';
import { Loading, ErrorMessage, StatusBadge, ConfirmDialog } from '@/components/common';
import { formatDateTime, maskCardNumber } from '@/utils';
import RequestForm from './RequestForm';
import RequestDetails from './RequestDetails';

const RequestList: React.FC = () => {
  const {
    requests,
    loadingState,
    error,
    deleteLoading,
    processLoading,
    fetchRequests,
    deleteRequest,
    approveRequest,
    rejectRequest,
    clearError,
  } = useRequestStore();

  const [selectedRequest, setSelectedRequest] = useState<CardRequest | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isProcessDialogOpen, setIsProcessDialogOpen] = useState(false);
  const [processAction, setProcessAction] = useState<'approve' | 'reject' | null>(null);
  const [requestToDelete, setRequestToDelete] = useState<number | null>(null);
  const [requestToProcess, setRequestToProcess] = useState<number | null>(null);
  const [processRemark, setProcessRemark] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const handleCreateRequest = () => {
    setSelectedRequest(null);
    setIsFormOpen(true);
  };

  const handleEditRequest = (request: CardRequest) => {
    setSelectedRequest(request);
    setIsFormOpen(true);
  };

  const handleViewRequest = (request: CardRequest) => {
    setSelectedRequest(request);
    setIsDetailsOpen(true);
  };

  const handleDeleteClick = (requestId: number) => {
    setRequestToDelete(requestId);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (requestToDelete) {
      const success = await deleteRequest(requestToDelete);
      if (success) {
        setIsDeleteDialogOpen(false);
        setRequestToDelete(null);
      }
    }
  };

  const handleApproveClick = (requestId: number) => {
    setRequestToProcess(requestId);
    setProcessAction('approve');
    setProcessRemark('');
    setIsProcessDialogOpen(true);
  };

  const handleRejectClick = (requestId: number) => {
    setRequestToProcess(requestId);
    setProcessAction('reject');
    setProcessRemark('');
    setIsProcessDialogOpen(true);
  };

  const handleProcessConfirm = async () => {
    if (requestToProcess && processAction) {
      const result =
        processAction === 'approve'
          ? await approveRequest(requestToProcess, processRemark)
          : await rejectRequest(requestToProcess, processRemark);

      if (result) {
        setIsProcessDialogOpen(false);
        setRequestToProcess(null);
        setProcessAction(null);
        setProcessRemark('');
      }
    }
  };

  const handleFormSuccess = () => {
    setIsFormOpen(false);
    setSelectedRequest(null);
    fetchRequests();
  };

  const filteredRequests = requests.filter((request) => {
    const searchLower = searchTerm.toLowerCase();
    return (
      request.cardNumber.toLowerCase().includes(searchLower) ||
      request.requestStatusDescription.toLowerCase().includes(searchLower) ||
      request.requestReasonDescription.toLowerCase().includes(searchLower) ||
      request.remark?.toLowerCase().includes(searchLower)
    );
  });

  if (loadingState === 'loading' && requests.length === 0) {
    return <Loading message="Loading requests..." />;
  }

  return (
    <div className="request-list-container">
      <div className="request-list-header">
        <h1>Request Management</h1>
        <button className="btn btn-primary" onClick={handleCreateRequest}>
          + Create Request
        </button>
      </div>

      {error && (
        <ErrorMessage
          message={error}
          onClose={clearError}
          onRetry={fetchRequests}
        />
      )}

      <div className="search-filter-bar">
        <input
          type="text"
          className="search-input"
          placeholder="Search by card number, status, reason..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="card-stats">
        <div className="stat-card">
          <div className="stat-label">Total Requests</div>
          <div className="stat-value">{requests.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending</div>
          <div className="stat-value">
            {requests.filter((r) => r.requestStatusCode === 'PEND').length}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Approved</div>
          <div className="stat-value">
            {requests.filter((r) => r.requestStatusCode === 'APPR').length}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Rejected</div>
          <div className="stat-value">
            {requests.filter((r) => r.requestStatusCode === 'RJCT').length}
          </div>
        </div>
      </div>

      <div className="table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Request ID</th>
              <th>Card Number</th>
              <th>Type</th>
              <th>Status</th>
              <th>Created</th>
              <th>Remark</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRequests.length === 0 ? (
              <tr>
                <td colSpan={7} className="no-data">
                  {searchTerm ? 'No requests found' : 'No requests available'}
                </td>
              </tr>
            ) : (
              filteredRequests.map((request) => (
                <tr key={request.requestId}>
                  <td>#{request.requestId}</td>
                  <td className="font-mono">{maskCardNumber(request.cardNumber)}</td>
                  <td>{request.requestReasonDescription}</td>
                  <td>
                    <StatusBadge
                      status={request.requestStatusCode}
                      description={request.requestStatusDescription}
                    />
                  </td>
                  <td>{formatDateTime(request.createdTime)}</td>
                  <td className="truncate">{request.remark || '-'}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-icon"
                        onClick={() => handleViewRequest(request)}
                        title="View Details"
                      >
                        👁️
                      </button>
                      {request.requestStatusCode === 'PEND' && (
                        <>
                          <button
                            className="btn-icon"
                            onClick={() => handleEditRequest(request)}
                            title="Edit"
                          >
                            ✏️
                          </button>
                          <button
                            className="btn-icon btn-success"
                            onClick={() => handleApproveClick(request.requestId)}
                            title="Approve"
                            disabled={processLoading}
                          >
                            ✓
                          </button>
                          <button
                            className="btn-icon btn-danger"
                            onClick={() => handleRejectClick(request.requestId)}
                            title="Reject"
                            disabled={processLoading}
                          >
                            ✕
                          </button>
                        </>
                      )}
                      {(request.requestStatusCode === 'PEND' ||
                        request.requestStatusCode === 'RJCT') && (
                        <button
                          className="btn-icon btn-danger"
                          onClick={() => handleDeleteClick(request.requestId)}
                          title="Delete"
                          disabled={deleteLoading}
                        >
                          🗑️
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

      {isFormOpen && (
        <RequestForm
          request={selectedRequest}
          onClose={() => setIsFormOpen(false)}
          onSuccess={handleFormSuccess}
        />
      )}

      {isDetailsOpen && selectedRequest && (
        <RequestDetails
          request={selectedRequest}
          onClose={() => setIsDetailsOpen(false)}
          onEdit={() => {
            setIsDetailsOpen(false);
            setIsFormOpen(true);
          }}
          onApprove={() => {
            setIsDetailsOpen(false);
            handleApproveClick(selectedRequest.requestId);
          }}
          onReject={() => {
            setIsDetailsOpen(false);
            handleRejectClick(selectedRequest.requestId);
          }}
        />
      )}

      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        title="Delete Request"
        message="Are you sure you want to delete this request? This action cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleDeleteConfirm}
        onCancel={() => {
          setIsDeleteDialogOpen(false);
          setRequestToDelete(null);
        }}
      />

      {isProcessDialogOpen && (
        <div className="modal-overlay" onClick={() => setIsProcessDialogOpen(false)}>
          <div className="modal-content modal-small" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">
                {processAction === 'approve' ? 'Approve' : 'Reject'} Request
              </h2>
            </div>
            <div className="modal-body">
              <p>
                Are you sure you want to {processAction} this request?
              </p>
              <div className="form-group">
                <label htmlFor="processRemark">Remark (Optional)</label>
                <textarea
                  id="processRemark"
                  value={processRemark}
                  onChange={(e) => setProcessRemark(e.target.value)}
                  placeholder="Enter a remark..."
                  rows={3}
                  maxLength={500}
                />
              </div>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => setIsProcessDialogOpen(false)}
              >
                Cancel
              </button>
              <button
                className={`btn ${processAction === 'approve' ? 'btn-primary' : 'btn-danger'}`}
                onClick={handleProcessConfirm}
                disabled={processLoading}
              >
                {processLoading ? 'Processing...' : processAction === 'approve' ? 'Approve' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RequestList;
