import React from 'react';
import { Card } from '@/types';
import { Modal, StatusBadge } from '@/components/common';
import {
  formatCurrency,
  formatExpiryDate,
  formatDateTime,
  maskCardNumber,
  calculatePercentage,
  formatPercentage,
} from '@/utils';

interface CardDetailsProps {
  card: Card;
  onClose: () => void;
  onEdit: () => void;
}

const CardDetails: React.FC<CardDetailsProps> = ({ card, onClose, onEdit }) => {
  const creditUtilization = calculatePercentage(
    card.creditLimit - card.availableCreditLimit,
    card.creditLimit
  );

  const cashUtilization = calculatePercentage(
    card.cashLimit - card.availableCashLimit,
    card.cashLimit
  );

  return (
    <Modal isOpen={true} onClose={onClose} title="Card Details" size="large">
      <div className="card-details">
        <div className="detail-section">
          <h3>Card Information</h3>
          <div className="detail-grid">
            <div className="detail-item">
              <label>Card Number</label>
              <div className="detail-value font-mono">
                {maskCardNumber(card.cardNumber)}
              </div>
            </div>

            <div className="detail-item">
              <label>Expiry Date</label>
              <div className="detail-value">{formatExpiryDate(card.expiryDate)}</div>
            </div>

            <div className="detail-item">
              <label>Status</label>
              <div className="detail-value">
                <StatusBadge
                  status={card.cardStatus}
                  description={card.cardStatusDescription}
                />
              </div>
            </div>

            <div className="detail-item">
              <label>Last Updated</label>
              <div className="detail-value">
                {formatDateTime(card.lastUpdateTime)}
              </div>
            </div>
          </div>
        </div>

        <div className="detail-section">
          <h3>Credit Limits</h3>
          <div className="detail-grid">
            <div className="detail-item">
              <label>Total Credit Limit</label>
              <div className="detail-value">
                {formatCurrency(card.creditLimit)}
              </div>
            </div>

            <div className="detail-item">
              <label>Available Credit</label>
              <div className="detail-value text-success">
                {formatCurrency(card.availableCreditLimit)}
              </div>
            </div>

            <div className="detail-item">
              <label>Used Credit</label>
              <div className="detail-value">
                {formatCurrency(card.creditLimit - card.availableCreditLimit)}
              </div>
            </div>

            <div className="detail-item">
              <label>Credit Utilization</label>
              <div className="detail-value">
                {formatPercentage(creditUtilization)}
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${creditUtilization}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="detail-section">
          <h3>Cash Limits</h3>
          <div className="detail-grid">
            <div className="detail-item">
              <label>Total Cash Limit</label>
              <div className="detail-value">
                {formatCurrency(card.cashLimit)}
              </div>
            </div>

            <div className="detail-item">
              <label>Available Cash</label>
              <div className="detail-value text-success">
                {formatCurrency(card.availableCashLimit)}
              </div>
            </div>

            <div className="detail-item">
              <label>Used Cash</label>
              <div className="detail-value">
                {formatCurrency(card.cashLimit - card.availableCashLimit)}
              </div>
            </div>

            <div className="detail-item">
              <label>Cash Utilization</label>
              <div className="detail-value">
                {formatPercentage(cashUtilization)}
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${cashUtilization}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
          <button className="btn btn-primary" onClick={onEdit}>
            Edit Card
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default CardDetails;
