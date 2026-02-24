import React, { useEffect, useState } from 'react';
import { useRequestStore } from '@/store';
import { Loading, ErrorMessage, StatusBadge, Pagination } from '@/components/common';
import { formatDateTime, maskCardNumber } from '@/utils';

const RequestApprovalList: React.FC = () => {
  const {
    requests,
    paginatedRequests,
    loadingState,
    error,
    processLoading,
    fetchRequests,
    fetchRequestsPaginated,
    approveRequest,
    rejectRequest,
    clearError,
  } = useRequestStore();

  const [isProcessDialogOpen, setIsProcessDialogOpen] = useState(false);
  const [processAction, setProcessAction] = useState<'approve' | 'reject' | null>(null);
  const [requestToProcess, setRequestToProcess] = useState<number | null>(null);
  const [processRemark, setProcessRemark] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'PEND' | 'APPR' | 'RJCT'>('all');
  const [usePagination] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    if (usePagination) {
      fetchRequestsPaginated({ page: currentPage, pageSize });
    } else {
      fetchRequests();
    }
  }, [usePagination, currentPage, pageSize, fetchRequests, fetchRequestsPaginated]);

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
      // Close dialog immediately
      setIsProcessDialogOpen(false);
      const requestId = requestToProcess;
      const action = processAction;
      const remark = processRemark;
      setRequestToProcess(null);
      setProcessAction(null);
      setProcessRemark('');

      // Process request in background
      action === 'approve'
        ? await approveRequest(requestId, remark)
        : await rejectRequest(requestId, remark);
      
      // Refresh the list after processing
      if (usePagination) {
        fetchRequestsPaginated({ page: currentPage, pageSize });
      } else {
        fetchRequests();
      }
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(0); // Reset to first page when page size changes
  };

  // Use paginated data if available, otherwise use regular requests
  const displayRequests = usePagination && paginatedRequests ? paginatedRequests.content : requests;

  // Debug: Log the first request to see what data we have
  useEffect(() => {
    if (displayRequests.length > 0) {
      console.log('RequestApprovalList - Sample request data:', {
        requestId: displayRequests[0].requestId,
        maskedCardId: displayRequests[0].maskedCardId,
        cardNumber: displayRequests[0].cardNumber,
        hasAsterisk: displayRequests[0].cardNumber.includes('*')
      });
    }
  }, [displayRequests]);

  const filteredRequests = displayRequests.filter((request) => {
    // Only show activation (ACTI) and deactivation (CDCL) requests
    if (request.requestReasonCode !== 'ACTI' && request.requestReasonCode !== 'CDCL') {
      return false;
    }

    // Apply status filter
    if (statusFilter !== 'all' && request.requestStatusCode !== statusFilter) {
      return false;
    }

    // Apply search filter
    const searchLower = searchTerm.toLowerCase();
    return (
      request.cardNumber.toLowerCase().includes(searchLower) ||
      request.requestStatusDescription.toLowerCase().includes(searchLower) ||
      request.requestReasonDescription.toLowerCase().includes(searchLower) ||
      request.remark?.toLowerCase().includes(searchLower)
    );
  });

  const activationDeactivationRequests = displayRequests.filter(
    (r) => r.requestReasonCode === 'ACTI' || r.requestReasonCode === 'CDCL'
  );
  const pendingRequests = activationDeactivationRequests.filter((r) => r.requestStatusCode === 'PEND');

  if (loadingState === 'loading' && displayRequests.length === 0) {
    return <Loading message="Loading requests..." />;
  }

  return (
    <div className="request-list-container">
      <div className="request-list-header">
        <h1>Request Approval</h1>
        {pendingRequests.length > 0 && (
          <div className="badge badge-warning">
            {pendingRequests.length} Pending
          </div>
        )}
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
        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as any)}
        >
          <option value="all">All Status</option>
          <option value="PEND">Pending</option>
          <option value="APPR">Approved</option>
          <option value="RJCT">Rejected</option>
        </select>
      </div>

      <div className="card-stats">
        <div className="stat-card">
          <div className="stat-label">Total Requests</div>
          <div className="stat-value">
            {usePagination && paginatedRequests ? paginatedRequests.totalElements : activationDeactivationRequests.length}
          </div>
        </div>
        <div className="stat-card stat-warning">
          <div className="stat-label">Pending</div>
          <div className="stat-value">
            {activationDeactivationRequests.filter((r) => r.requestStatusCode === 'PEND').length}
          </div>
        </div>
        <div className="stat-card stat-success">
          <div className="stat-label">Approved</div>
          <div className="stat-value">
            {activationDeactivationRequests.filter((r) => r.requestStatusCode === 'APPR').length}
          </div>
        </div>
        <div className="stat-card stat-danger">
          <div className="stat-label">Rejected</div>
          <div className="stat-value">
            {activationDeactivationRequests.filter((r) => r.requestStatusCode === 'RJCT').length}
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
                  {searchTerm || statusFilter !== 'all' ? 'No requests found' : 'No requests available'}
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
                      {request.requestStatusCode === 'PEND' ? (
                        <>
                          <button
                            className="btn btn-success btn-sm"
                            onClick={() => handleApproveClick(request.requestId)}
                            title="Approve"
                            disabled={processLoading}
                          >
                            <span>Approve</span>
                          </button>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => handleRejectClick(request.requestId)}
                            title="Reject"
                            disabled={processLoading}
                          >
                            <span>Reject</span>
                          </button>
                        </>
                      ) : (
                        <span className="text-muted">—</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {usePagination && paginatedRequests && (
        <Pagination
          currentPage={paginatedRequests.page}
          totalPages={paginatedRequests.totalPages}
          pageSize={pageSize}
          totalElements={paginatedRequests.totalElements}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          isFirst={paginatedRequests.first}
          isLast={paginatedRequests.last}
        />
      )}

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

export default RequestApprovalList;
