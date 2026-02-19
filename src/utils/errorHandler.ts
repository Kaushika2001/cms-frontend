import { AxiosError } from 'axios';
import { ApiError, ValidationError } from '@/types';

/**
 * Extract error message from API error
 */
export const getErrorMessage = (error: unknown): string => {
  if (error instanceof AxiosError) {
    const apiError = error.response?.data as ApiError;
    return apiError?.message || error.message || 'An unexpected error occurred';
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'An unexpected error occurred';
};

/**
 * Extract validation errors from API error
 */
export const getValidationErrors = (error: unknown): ValidationError[] => {
  if (error instanceof AxiosError) {
    const apiError = error.response?.data as ApiError;
    
    if (apiError?.details && apiError.details.length > 0) {
      return apiError.details.map((detail) => {
        const [field, ...messageParts] = detail.split(':');
        return {
          field: field.trim(),
          message: messageParts.join(':').trim(),
        };
      });
    }
  }

  return [];
};

/**
 * Check if error is a 404 Not Found error
 */
export const isNotFoundError = (error: unknown): boolean => {
  if (error instanceof AxiosError) {
    return error.response?.status === 404;
  }
  return false;
};

/**
 * Check if error is a 409 Conflict error
 */
export const isConflictError = (error: unknown): boolean => {
  if (error instanceof AxiosError) {
    return error.response?.status === 409;
  }
  return false;
};

/**
 * Check if error is a 400 Bad Request error
 */
export const isBadRequestError = (error: unknown): boolean => {
  if (error instanceof AxiosError) {
    return error.response?.status === 400;
  }
  return false;
};

/**
 * Check if error is a validation error
 */
export const isValidationError = (error: unknown): boolean => {
  if (error instanceof AxiosError) {
    const apiError = error.response?.data as ApiError;
    return error.response?.status === 400 && 
           apiError?.details && 
           apiError.details.length > 0;
  }
  return false;
};

/**
 * Get user-friendly error message based on error type
 */
export const getUserFriendlyErrorMessage = (error: unknown): string => {
  if (isNotFoundError(error)) {
    return 'The requested resource was not found.';
  }

  if (isConflictError(error)) {
    return 'This resource already exists.';
  }

  if (isValidationError(error)) {
    return 'Please check your input and try again.';
  }

  if (error instanceof AxiosError) {
    if (error.response?.status === 500) {
      return 'A server error occurred. Please try again later.';
    }

    if (error.response?.status === 403) {
      return 'You do not have permission to perform this action.';
    }

    if (error.response?.status === 401) {
      return 'Please log in to continue.';
    }

    if (error.code === 'ECONNABORTED') {
      return 'The request timed out. Please try again.';
    }

    if (error.code === 'ERR_NETWORK') {
      return 'Network error. Please check your connection.';
    }
  }

  return getErrorMessage(error);
};

/**
 * Log error to console (can be extended to log to external service)
 */
export const logError = (error: unknown, context?: string): void => {
  console.error(
    `[Error${context ? ` - ${context}` : ''}]:`,
    error
  );

  if (error instanceof AxiosError) {
    console.error('Response:', error.response?.data);
    console.error('Status:', error.response?.status);
    console.error('Headers:', error.response?.headers);
  }
};

/**
 * Handle API error with logging and user-friendly message
 */
export const handleApiError = (
  error: unknown,
  context?: string
): {
  message: string;
  validationErrors: ValidationError[];
} => {
  logError(error, context);

  return {
    message: getUserFriendlyErrorMessage(error),
    validationErrors: getValidationErrors(error),
  };
};
