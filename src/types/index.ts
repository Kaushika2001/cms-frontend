/**
 * Card status codes
 */
export type CardStatus = 'IACT' | 'CACT' | 'DACT';

/**
 * Request status codes
 */
export type RequestStatus = 'PEND' | 'APPR' | 'RJCT';

/**
 * Request reason codes
 */
export type RequestReasonCode = 'ACTI' | 'CDCL';

/**
 * Card status descriptions
 */
export const CARD_STATUS_DESCRIPTIONS: Record<CardStatus, string> = {
  IACT: 'Inactive',
  CACT: 'Currently Active',
  DACT: 'Deactivated',
};

/**
 * Request status descriptions
 */
export const REQUEST_STATUS_DESCRIPTIONS: Record<RequestStatus, string> = {
  PEND: 'Pending',
  APPR: 'Approved',
  RJCT: 'Rejected',
};

/**
 * Request reason descriptions
 */
export const REQUEST_REASON_DESCRIPTIONS: Record<RequestReasonCode, string> = {
  ACTI: 'Activation',
  CDCL: 'Card Closure',
};

/**
 * Card interface matching the API response
 */
export interface Card {
  maskedCardId: string; // Unique ID from backend
  cardNumber: string; // Masked card number for display
  expiryDate: string;
  cardStatus: CardStatus;
  cardStatusDescription: string;
  creditLimit: number;
  cashLimit: number;
  availableCreditLimit: number;
  availableCashLimit: number;
  lastUpdateTime: string;
}

/**
 * Card Request interface matching the API response
 */
export interface CardRequest {
  requestId: number;
  maskedCardId: string; // Unique masked identifier (e.g., CRD-M-256AB400)
  cardNumber: string; // Masked card number for display (e.g., 453201******0366)
  requestReasonCode: RequestReasonCode;
  requestReasonDescription: string;
  requestStatusCode: RequestStatus;
  requestStatusDescription: string;
  remark?: string;
  createdTime: string;
}

/**
 * DTO for creating a new card
 */
export interface CreateCardDTO {
  cardNumber: string;
  expiryDate: string;
  cardStatus: CardStatus;
  creditLimit: number;
  cashLimit: number;
  availableCreditLimit: number;
  availableCashLimit: number;
}

/**
 * DTO for updating a card
 */
export interface UpdateCardDTO {
  cardNumber: string;
  expiryDate: string;
  cardStatus: CardStatus;
  creditLimit: number;
  cashLimit: number;
  availableCreditLimit: number;
  availableCashLimit: number;
}

/**
 * DTO for creating a new request
 */
export interface CreateCardRequestDTO {
  maskedCardId?: string; // Use maskedCardId when available
  cardNumber?: string; // Fallback for backward compatibility
  requestReasonCode: RequestReasonCode;
  remark?: string;
}

/**
 * DTO for updating a request
 */
export interface UpdateCardRequestDTO {
  maskedCardId?: string; // Use maskedCardId when available
  cardNumber?: string; // Fallback for backward compatibility
  requestReasonCode: RequestReasonCode;
  remark?: string;
}

/**
 * DTO for approving/rejecting a request
 */
export interface ProcessRequestDTO {
  requestStatusCode: 'APPR' | 'RJCT';
  remark?: string;
}

/**
 * API Error response structure
 */
export interface ApiError {
  timestamp: string;
  status: number;
  error: string;
  message: string;
  path: string;
  details: string[];
}

/**
 * Validation error structure
 */
export interface ValidationError {
  field: string;
  message: string;
}

/**
 * Filter options for cards
 */
export interface CardFilters {
  status?: CardStatus;
  expired?: boolean;
  expiringSoon?: number; // days
  searchTerm?: string;
}

/**
 * Filter options for requests
 */
export interface RequestFilters {
  status?: RequestStatus;
  reasonCode?: RequestReasonCode;
  cardNumber?: string;
  searchTerm?: string;
}

/**
 * Pagination parameters
 */
export interface PaginationParams {
  page: number;
  pageSize: number;
}

/**
 * Sort parameters
 */
export interface SortParams {
  field: string;
  order: 'asc' | 'desc';
}

/**
 * API response wrapper for lists
 */
export interface ApiListResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

/**
 * Loading state
 */
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

/**
 * Form state for Card
 */
export interface CardFormState {
  cardNumber: string;
  expiryDate: string;
  cardStatus: CardStatus;
  creditLimit: string; // String for form input
  cashLimit: string;
  availableCreditLimit: string;
  availableCashLimit: string;
}

/**
 * Form state for Request
 */
export interface RequestFormState {
  maskedCardId?: string; // Preferred: Use masked card ID
  cardNumber?: string; // Fallback: Use card number if maskedCardId not available
  requestReasonCode: RequestReasonCode;
  remark: string;
}

/**
 * Card statistics
 */
export interface CardStats {
  total: number;
  active: number;
  inactive: number;
  deactivated: number;
  expired: number;
  expiringSoon: number;
}

/**
 * Request statistics
 */
export interface RequestStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

/**
 * Pagination response from backend
 */
export interface PaginatedResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}
