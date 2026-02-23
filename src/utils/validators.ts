import { CardStatus, RequestStatus, RequestReasonCode } from '@/types';

/**
 * Validate card number format (13-16 digits)
 */
export const validateCardNumber = (cardNumber: string): string | null => {
  if (!cardNumber) {
    return 'Card number is required';
  }

  const regex = /^\d{13,16}$/;
  if (!regex.test(cardNumber)) {
    return 'Card number must be 13-16 digits';
  }

  return null;
};

/**
 * Validate masked card ID format (CRD-M-XXXXXXXX)
 */
export const validateMaskedCardId = (maskedCardId: string): string | null => {
  if (!maskedCardId) {
    return null; // Optional field
  }

  const regex = /^CRD-M-[0-9A-F]{8}$/i;
  if (!regex.test(maskedCardId)) {
    return 'Masked card ID must be in format CRD-M-XXXXXXXX';
  }

  return null;
};

/**
 * Validate expiry date (must be future date)
 * Accepts YYYY-MM format from month input
 */
export const validateExpiryDate = (expiryDate: string): string | null => {
  if (!expiryDate) {
    return 'Expiry date is required';
  }

  // Handle month format (YYYY-MM) by setting to last day of month
  const date = new Date(expiryDate + '-01');
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (isNaN(date.getTime())) {
    return 'Invalid date format';
  }

  if (lastDay <= today) {
    return 'Expiry date must be in the future';
  }

  return null;
};

/**
 * Validate card status
 */
export const validateCardStatus = (status: string): string | null => {
  const validStatuses: CardStatus[] = ['IACT', 'CACT', 'DACT'];
  
  if (!status) {
    return 'Status is required';
  }

  if (!validStatuses.includes(status as CardStatus)) {
    return 'Invalid status. Must be IACT, CACT, or DACT';
  }

  return null;
};

/**
 * Validate credit limit
 */
export const validateCreditLimit = (limit: string | number): string | null => {
  const numLimit = typeof limit === 'string' ? parseFloat(limit) : limit;

  if (isNaN(numLimit)) {
    return 'Credit limit must be a number';
  }

  if (numLimit < 0) {
    return 'Credit limit must be greater than or equal to 0';
  }

  return null;
};

/**
 * Validate cash limit
 */
export const validateCashLimit = (limit: string | number): string | null => {
  const numLimit = typeof limit === 'string' ? parseFloat(limit) : limit;

  if (isNaN(numLimit)) {
    return 'Cash limit must be a number';
  }

  if (numLimit < 0) {
    return 'Cash limit must be greater than or equal to 0';
  }

  return null;
};

/**
 * Validate request reason code
 */
export const validateRequestReason = (reason: string): string | null => {
  const validReasons: RequestReasonCode[] = ['ACTI', 'CDCL'];
  
  if (!reason) {
    return 'Request reason is required';
  }

  if (!validReasons.includes(reason as RequestReasonCode)) {
    return 'Invalid request reason. Must be ACTI or CDCL';
  }

  return null;
};

/**
 * Validate remark length
 */
export const validateRemark = (remark: string): string | null => {
  if (remark && remark.length > 500) {
    return 'Remark must not exceed 500 characters';
  }

  return null;
};

/**
 * Validate request status
 */
export const validateRequestStatus = (status: string): string | null => {
  const validStatuses: RequestStatus[] = ['PEND', 'APPR', 'RJCT'];
  
  if (!status) {
    return 'Status is required';
  }

  if (!validStatuses.includes(status as RequestStatus)) {
    return 'Invalid status. Must be PEND, APPR, or RJCT';
  }

  return null;
};

/**
 * Validate that available limit doesn't exceed total limit
 */
export const validateAvailableLimit = (
  available: number,
  total: number,
  type: 'credit' | 'cash'
): string | null => {
  if (available > total) {
    return `Available ${type} limit cannot exceed total ${type} limit`;
  }

  return null;
};

/**
 * Check if date string is valid
 */
export const isValidDate = (dateString: string): boolean => {
  const date = new Date(dateString);
  return !isNaN(date.getTime());
};

/**
 * Check if date is in the past
 */
export const isDateInPast = (dateString: string): boolean => {
  const date = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date < today;
};

/**
 * Check if date is in the future
 */
export const isDateInFuture = (dateString: string): boolean => {
  const date = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return date > today;
};

/**
 * Validate all card form fields
 */
export interface CardValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export const validateCardForm = (data: {
  cardNumber: string;
  expiryDate: string;
  cardStatus: string;
  creditLimit: string;
  cashLimit: string;
  availableCreditLimit: string;
  availableCashLimit: string;
}): CardValidationResult => {
  const errors: Record<string, string> = {};

  const cardNumberError = validateCardNumber(data.cardNumber);
  if (cardNumberError) errors.cardNumber = cardNumberError;

  const expiryDateError = validateExpiryDate(data.expiryDate);
  if (expiryDateError) errors.expiryDate = expiryDateError;

  const statusError = validateCardStatus(data.cardStatus);
  if (statusError) errors.cardStatus = statusError;

  const creditLimitError = validateCreditLimit(data.creditLimit);
  if (creditLimitError) errors.creditLimit = creditLimitError;

  const cashLimitError = validateCashLimit(data.cashLimit);
  if (cashLimitError) errors.cashLimit = cashLimitError;

  const availableCreditError = validateCreditLimit(data.availableCreditLimit);
  if (availableCreditError) errors.availableCreditLimit = availableCreditError;

  const availableCashError = validateCashLimit(data.availableCashLimit);
  if (availableCashError) errors.availableCashLimit = availableCashError;

  // Validate available limits don't exceed total limits
  if (!creditLimitError && !availableCreditError) {
    const availableCreditLimitError = validateAvailableLimit(
      parseFloat(data.availableCreditLimit),
      parseFloat(data.creditLimit),
      'credit'
    );
    if (availableCreditLimitError) errors.availableCreditLimit = availableCreditLimitError;
  }

  if (!cashLimitError && !availableCashError) {
    const availableCashLimitError = validateAvailableLimit(
      parseFloat(data.availableCashLimit),
      parseFloat(data.cashLimit),
      'cash'
    );
    if (availableCashLimitError) errors.availableCashLimit = availableCashLimitError;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Validate request form fields
 */
export interface RequestValidationResult {
  isValid: boolean;
  errors: Record<string, string>;
}

export const validateRequestForm = (data: {
  maskedCardId?: string;
  cardNumber?: string;
  requestReasonCode: string;
  remark?: string;
}): RequestValidationResult => {
  const errors: Record<string, string> = {};

  // Either maskedCardId or cardNumber must be provided
  if (!data.maskedCardId && !data.cardNumber) {
    errors.maskedCardId = 'Either masked card ID or card number is required';
    errors.cardNumber = 'Either masked card ID or card number is required';
  } else {
    // Validate maskedCardId if provided
    if (data.maskedCardId) {
      const maskedCardIdError = validateMaskedCardId(data.maskedCardId);
      if (maskedCardIdError) errors.maskedCardId = maskedCardIdError;
    }

    // Validate cardNumber if provided
    if (data.cardNumber) {
      const cardNumberError = validateCardNumber(data.cardNumber);
      if (cardNumberError) errors.cardNumber = cardNumberError;
    }
  }

  const reasonError = validateRequestReason(data.requestReasonCode);
  if (reasonError) errors.requestReasonCode = reasonError;

  if (data.remark) {
    const remarkError = validateRemark(data.remark);
    if (remarkError) errors.remark = remarkError;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
