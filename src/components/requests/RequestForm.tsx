import React, { useState, useEffect } from 'react';
import { useRequestStore } from '@/store';
import { CardRequest, RequestFormState, RequestReasonCode } from '@/types';
import { Modal } from '@/components/common';
import { validateRequestForm } from '@/utils';

interface RequestFormProps {
  request?: CardRequest | null;
  onClose: () => void;
  onSuccess: () => void;
  fixedRequestType?: RequestReasonCode;
}

const RequestForm: React.FC<RequestFormProps> = ({ request, onClose, onSuccess, fixedRequestType }) => {
  const { createRequest, updateRequest, createLoading, updateLoading, error } =
    useRequestStore();

  const [formData, setFormData] = useState<RequestFormState>({
    maskedCardId: '',
    cardNumber: '',
    requestReasonCode: fixedRequestType || 'ACTI',
    remark: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (request) {
      setFormData({
        maskedCardId: '', // Backend doesn't return maskedCardId in request, only masked cardNumber
        cardNumber: request.cardNumber,
        requestReasonCode: fixedRequestType || request.requestReasonCode,
        remark: request.remark || '',
      });
    } else if (fixedRequestType) {
      setFormData((prev) => ({
        ...prev,
        requestReasonCode: fixedRequestType,
      }));
    }
  }, [request, fixedRequestType]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    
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
    const validation = validateRequestForm(formData);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    setIsSubmitting(true);
    setErrors({});

    const requestData = {
      maskedCardId: formData.maskedCardId || undefined,
      cardNumber: formData.cardNumber || undefined,
      requestReasonCode: (fixedRequestType || formData.requestReasonCode) as RequestReasonCode,
      remark: formData.remark || undefined,
    };

    try {
      if (request) {
        // Update existing request
        const result = await updateRequest(request.requestId, requestData);
        if (result) {
          onSuccess();
        }
      } else {
        // Create new request
        const result = await createRequest(requestData);
        if (result) {
          onSuccess();
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const loading = createLoading || updateLoading || isSubmitting;

  // Disable editing if request is not pending
  const isDisabled = !!(request && request.requestStatusCode !== 'PEND');

  const getFormTitle = () => {
    if (fixedRequestType === 'ACTI') {
      return request ? 'Edit Activation Request' : 'Create Activation Request';
    }
    return request ? 'Edit Request' : 'Create New Request';
  };

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={getFormTitle()}
      size="medium"
    >
      <form onSubmit={handleSubmit} className="request-form">
        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        {isDisabled && (
          <div className="alert alert-warning">
            Only pending requests can be edited.
          </div>
        )}

        <div className="form-group">
          <label htmlFor="maskedCardId">
            Masked Card ID
          </label>
          <input
            type="text"
            id="maskedCardId"
            name="maskedCardId"
            value={formData.maskedCardId}
            onChange={handleChange}
            className={errors.maskedCardId ? 'error' : ''}
            placeholder="CRD-M-XXXXXXXX"
            disabled={isDisabled}
          />
          {errors.maskedCardId && (
            <span className="error-text">{errors.maskedCardId}</span>
          )}
          <small className="help-text">
            Enter the masked card ID (e.g., CRD-M-256AB400)
          </small>
        </div>

        <div className="form-group">
          <label htmlFor="cardNumber">
            OR Card Number
          </label>
          <input
            type="text"
            id="cardNumber"
            name="cardNumber"
            value={formData.cardNumber}
            onChange={handleChange}
            className={errors.cardNumber ? 'error' : ''}
            placeholder="1234567890123456 or 453201******0366"
            disabled={isDisabled}
          />
          {errors.cardNumber && (
            <span className="error-text">{errors.cardNumber}</span>
          )}
          <small className="help-text">
            Enter full card number (16 digits) or masked card number
          </small>
        </div>

        <div className="form-group">
          <label htmlFor="requestReasonCode">
            Request Type <span className="required">*</span>
          </label>
          {fixedRequestType ? (
            <>
              <input
                type="text"
                id="requestReasonCode"
                name="requestReasonCode"
                value={fixedRequestType === 'ACTI' ? 'Activation' : 'Card Closure'}
                disabled
                className="disabled"
              />
              <small className="help-text">
                {fixedRequestType === 'ACTI' ? 'Card activation request' : 'Card closure request'}
              </small>
            </>
          ) : (
            <>
              <select
                id="requestReasonCode"
                name="requestReasonCode"
                value={formData.requestReasonCode}
                onChange={handleChange}
                className={errors.requestReasonCode ? 'error' : ''}
                disabled={isDisabled}
              >
                <option value="ACTI">Activation</option>
                <option value="CDCL">Card Closure</option>
              </select>
              {errors.requestReasonCode && (
                <span className="error-text">{errors.requestReasonCode}</span>
              )}
            </>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="remark">
            Remark (Optional)
          </label>
          <textarea
            id="remark"
            name="remark"
            value={formData.remark}
            onChange={handleChange}
            className={errors.remark ? 'error' : ''}
            placeholder="Enter any additional notes or comments..."
            rows={4}
            maxLength={500}
            disabled={isDisabled}
          />
          {errors.remark && (
            <span className="error-text">{errors.remark}</span>
          )}
          <small className="help-text">
            Maximum 500 characters ({formData.remark.length}/500)
          </small>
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
          {!isDisabled && (
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Saving...' : request ? 'Update Request' : 'Create Request'}
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
};

export default RequestForm;
