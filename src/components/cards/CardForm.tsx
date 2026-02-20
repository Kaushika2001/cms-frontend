import React, { useState, useEffect } from 'react';
import { useCardStore } from '@/store';
import { Card, CardFormState, CardStatus } from '@/types';
import { Modal } from '@/components/common';
import { validateCardForm } from '@/utils';
import CardPreview from './CardPreview';

interface CardFormProps {
  card?: Card | null;
  onClose: () => void;
  onSuccess: () => void;
}

const CardForm: React.FC<CardFormProps> = ({ card, onClose, onSuccess }) => {
  const { createCard, updateCard, createLoading, updateLoading, error } =
    useCardStore();

  const [formData, setFormData] = useState<CardFormState>({
    cardNumber: '',
    expiryDate: '',
    cardStatus: 'IACT', // New cards default to Inactive status
    creditLimit: '',
    cashLimit: '',
    availableCreditLimit: '',
    availableCashLimit: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (card) {
      // Convert full date to month format (YYYY-MM) for month input
      const expiryMonth = card.expiryDate ? card.expiryDate.substring(0, 7) : '';
      
      setFormData({
        cardNumber: card.cardNumber,
        expiryDate: expiryMonth,
        cardStatus: card.cardStatus,
        creditLimit: card.creditLimit.toString(),
        cashLimit: card.cashLimit.toString(),
        availableCreditLimit: card.availableCreditLimit.toString(),
        availableCashLimit: card.availableCashLimit.toString(),
      });
    }
  }, [card]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    
    // Special handling for card number - remove spaces and limit to 16 digits
    if (name === 'cardNumber') {
      const digits = value.replace(/\D/g, '').slice(0, 16);
      setFormData((prev) => ({ ...prev, [name]: digits }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
    
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate form
    const validation = validateCardForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    // Convert month format (YYYY-MM) to full date (YYYY-MM-DD) - last day of month
    let expiryDate = formData.expiryDate;
    if (expiryDate && expiryDate.length === 7) { // YYYY-MM format
      const [year, month] = expiryDate.split('-');
      const lastDay = new Date(parseInt(year), parseInt(month), 0).getDate();
      expiryDate = `${year}-${month}-${String(lastDay).padStart(2, '0')}`;
    }

    const cardData = {
      cardNumber: formData.cardNumber,
      expiryDate: expiryDate,
      cardStatus: formData.cardStatus as CardStatus,
      creditLimit: parseFloat(formData.creditLimit),
      cashLimit: parseFloat(formData.cashLimit),
      availableCreditLimit: parseFloat(formData.availableCreditLimit),
      availableCashLimit: parseFloat(formData.availableCashLimit),
    };

    try {
      if (card) {
        // Update existing card
        const result = await updateCard(card.cardNumber, cardData);
        if (result) {
          onSuccess();
        }
      } else {
        // Create new card
        const result = await createCard(cardData);
        if (result) {
          onSuccess();
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const loading = createLoading || updateLoading || isSubmitting;

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={card ? 'Edit Card' : 'Create New Card'}
      size="large"
    >
      <form onSubmit={handleSubmit} className="card-form">
        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        {!card && (
          <div className="alert alert-info" style={{ marginBottom: 'var(--spacing-md)', background: '#e0f2fe', border: '1px solid #7dd3fc', color: '#0c4a6e' }}>
            ℹ️ New cards will be created with <strong>Inactive</strong> status. Use Card Activation requests to activate cards.
          </div>
        )}

        <div className="card-form-layout">
          <div className="card-form-preview">
            <CardPreview
              cardNumber={formData.cardNumber}
              expiryDate={formData.expiryDate}
              cardStatus={formData.cardStatus}
            />
          </div>

          <div className="card-form-fields">
            <div className="form-grid">
          <div className="form-group">
            <label htmlFor="cardNumber">
              Card Number <span className="required">*</span>
            </label>
            <input
              type="text"
              id="cardNumber"
              name="cardNumber"
              value={formData.cardNumber}
              onChange={handleChange}
              className={errors.cardNumber ? 'error' : ''}
              placeholder="1234567890123456"
              disabled={!!card}
              maxLength={16}
            />
            {errors.cardNumber && (
              <span className="error-text">{errors.cardNumber}</span>
            )}
            {!card && (
              <small className="help-text">
                Enter 13-16 digit card number (digits only, preview will format it)
              </small>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="expiryDate">
              Expiry Date <span className="required">*</span>
            </label>
            <input
              type="month"
              id="expiryDate"
              name="expiryDate"
              value={formData.expiryDate}
              onChange={handleChange}
              className={errors.expiryDate ? 'error' : ''}
            />
            {errors.expiryDate && (
              <span className="error-text">{errors.expiryDate}</span>
            )}
            <small className="help-text">
              Select expiry month and year
            </small>
          </div>

          <div className="form-group">
            <label htmlFor="creditLimit">
              Credit Limit <span className="required">*</span>
            </label>
            <input
              type="number"
              id="creditLimit"
              name="creditLimit"
              value={formData.creditLimit}
              onChange={handleChange}
              className={errors.creditLimit ? 'error' : ''}
              placeholder="50000.00"
              step="0.01"
              min="0"
            />
            {errors.creditLimit && (
              <span className="error-text">{errors.creditLimit}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="cashLimit">
              Cash Limit <span className="required">*</span>
            </label>
            <input
              type="number"
              id="cashLimit"
              name="cashLimit"
              value={formData.cashLimit}
              onChange={handleChange}
              className={errors.cashLimit ? 'error' : ''}
              placeholder="10000.00"
              step="0.01"
              min="0"
            />
            {errors.cashLimit && (
              <span className="error-text">{errors.cashLimit}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="availableCreditLimit">
              Available Credit Limit <span className="required">*</span>
            </label>
            <input
              type="number"
              id="availableCreditLimit"
              name="availableCreditLimit"
              value={formData.availableCreditLimit}
              onChange={handleChange}
              className={errors.availableCreditLimit ? 'error' : ''}
              placeholder="45000.00"
              step="0.01"
              min="0"
            />
            {errors.availableCreditLimit && (
              <span className="error-text">{errors.availableCreditLimit}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="availableCashLimit">
              Available Cash Limit <span className="required">*</span>
            </label>
            <input
              type="number"
              id="availableCashLimit"
              name="availableCashLimit"
              value={formData.availableCashLimit}
              onChange={handleChange}
              className={errors.availableCashLimit ? 'error' : ''}
              placeholder="8000.00"
              step="0.01"
              min="0"
            />
            {errors.availableCashLimit && (
              <span className="error-text">{errors.availableCashLimit}</span>
            )}
          </div>
        </div>
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
          >
            {loading ? 'Saving...' : card ? 'Update Card' : 'Create Card'}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default CardForm;
