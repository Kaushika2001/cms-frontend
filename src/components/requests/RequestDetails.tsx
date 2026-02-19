import React from 'react';
import { CardRequest } from '@/types';
import { Modal, StatusBadge } from '@/components/common';
import { formatDateTime, maskCardNumber } from '@/utils';

interface RequestDetailsProps {
  request: CardRequest;
  onClose: () => void;
  onEdit: () => void;
  onApprove?: () => void;
  onReject?: () => void;
}

const RequestDetails: React.FC<RequestDetailsProps> = ({
  request,
  onClose,
  onEdit,
  onApprove,
  onReject,
}) => {
  const isPending = request.requestStatusCode === 'PEND';

  return (
    <Modal isOpen={true} onClose={onClose} title="Request Details" size="medium">
      <div className="request-details">
        <div className="detail-section">
          <h3>Request Information</h3>
          <div className="detail-grid">
            <div className="detail-item">
              <label>Request ID</label>
              <div className="detail-value">#{request.requestId}</div>
            </div>

            <div className="detail-item">
              <label>Card Number</label>
              <div className="detail-value font-mono">
                {maskCardNumber(request.cardNumber)}
              </div>
            </div>

            <div className="detail-item">
              <label>Request Type</label>
              <div className="detail-value">
                {request.requestReasonDescription}
              </div>
            </div>

            <div className="detail-item">
              <label>Status</label>
              <div className="detail-value">
                <StatusBadge
                  status={request.requestStatusCode}
                  description={request.requestStatusDescription}
                />
              </div>
            </div>

            <div className="detail-item">
              <label>Created At</label>
              <div className="detail-value">
                {formatDateTime(request.createdTime)}
              </div>
            </div>
          </div>
        </div>

        {request.remark && (
          <div className="detail-section">
            <h3>Remark</h3>
            <div className="remark-box">{request.remark}</div>
          </div>
        )}

        <div className="form-actions">
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          {isPending && (
            <>
              <button className="btn btn-primary" onClick={onEdit}>
                Edit Request
              </button>
              {onApprove && (
                <button className="btn btn-success" onClick={onApprove}>
                  Approve
                </button>
              )}
              {onReject && (
                <button className="btn btn-danger" onClick={onReject}>
                  Reject
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default RequestDetails;
