import { create } from 'zustand';
import {
  CardRequest,
  RequestStatus,
  RequestReasonCode,
  CreateCardRequestDTO,
  UpdateCardRequestDTO,
  ProcessRequestDTO,
  LoadingState,
  RequestStats,
  PaginatedResponse,
  PaginationParams,
} from '@/types';
import { requestService } from '@/api';
import { handleApiError } from '@/utils';
import { resolveCardNumbers } from '@/utils/cardNumberResolver';

interface RequestState {
  // Data
  requests: CardRequest[];
  selectedRequest: CardRequest | null;
  requestStats: RequestStats | null;
  paginatedRequests: PaginatedResponse<CardRequest> | null;

  // Loading states
  loadingState: LoadingState;
  createLoading: boolean;
  updateLoading: boolean;
  processLoading: boolean;
  deleteLoading: boolean;

  // Error state
  error: string | null;

  // Actions
  fetchRequests: () => Promise<void>;
  fetchRequestsPaginated: (params: PaginationParams) => Promise<void>;
  fetchRequestById: (requestId: number) => Promise<void>;
  fetchRequestsByCardNumber: (cardNumber: string) => Promise<void>;
  fetchRequestsByCardNumberPaginated: (cardNumber: string, params: PaginationParams) => Promise<void>;
  fetchRequestsByStatus: (status: RequestStatus) => Promise<void>;
  fetchRequestsByStatusPaginated: (status: RequestStatus, params: PaginationParams) => Promise<void>;
  fetchRequestsByType: (type: RequestReasonCode) => Promise<void>;
  fetchRequestsByTypePaginated: (type: RequestReasonCode, params: PaginationParams) => Promise<void>;
  fetchPendingRequests: () => Promise<void>;
  fetchPendingRequestsPaginated: (params: PaginationParams) => Promise<void>;
  fetchRequestStats: () => Promise<void>;
  createRequest: (requestData: CreateCardRequestDTO) => Promise<CardRequest | null>;
  updateRequest: (requestId: number, requestData: UpdateCardRequestDTO) => Promise<CardRequest | null>;
  processRequest: (requestId: number, processData: ProcessRequestDTO) => Promise<CardRequest | null>;
  approveRequest: (requestId: number, remark?: string) => Promise<CardRequest | null>;
  rejectRequest: (requestId: number, remark?: string) => Promise<CardRequest | null>;
  deleteRequest: (requestId: number) => Promise<boolean>;
  createActivationRequest: (maskedCardId: string, remark?: string) => Promise<CardRequest | null>;
  createClosureRequest: (maskedCardId: string, remark?: string) => Promise<CardRequest | null>;
  setSelectedRequest: (request: CardRequest | null) => void;
  clearError: () => void;
  reset: () => void;
}

const initialState = {
  requests: [],
  selectedRequest: null,
  requestStats: null,
  paginatedRequests: null,
  loadingState: 'idle' as LoadingState,
  createLoading: false,
  updateLoading: false,
  processLoading: false,
  deleteLoading: false,
  error: null,
};

export const useRequestStore = create<RequestState>((set, get) => ({
  ...initialState,

  fetchRequests: async () => {
    set({ loadingState: 'loading', error: null });
    try {
      const requests = await requestService.getAllRequests();
      
      // Resolve card numbers (convert maskedCardId to actual masked card numbers)
      const processedRequests = await resolveCardNumbers(requests);
      
      set({ requests: processedRequests, loadingState: 'success' });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Requests');
      set({ error: message, loadingState: 'error' });
    }
  },

  fetchRequestsPaginated: async (params: PaginationParams) => {
    set({ loadingState: 'loading', error: null });
    try {
      const paginatedRequests = await requestService.getAllRequestsPaginated(params);
      
      console.log('=== RAW BACKEND REQUEST DATA ===');
      console.log('Full first request:', JSON.stringify(paginatedRequests.content[0], null, 2));
      console.log('All request field names:', paginatedRequests.content[0] ? Object.keys(paginatedRequests.content[0]) : []);
      
      // Resolve card numbers (convert maskedCardId to actual masked card numbers)
      const processedContent = await resolveCardNumbers(paginatedRequests.content);
      
      console.log('After resolution:', {
        sampleRequest: processedContent[0] ? {
          requestId: processedContent[0].requestId,
          maskedCardId: processedContent[0].maskedCardId,
          cardNumber: processedContent[0].cardNumber
        } : null
      });
      
      set({ 
        paginatedRequests: {
          ...paginatedRequests,
          content: processedContent
        }, 
        loadingState: 'success' 
      });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Requests');
      set({ error: message, loadingState: 'error' });
    }
  },

  fetchRequestById: async (requestId: number) => {
    set({ loadingState: 'loading', error: null });
    try {
      const request = await requestService.getRequestById(requestId);
      set({ selectedRequest: request, loadingState: 'success' });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Request');
      set({ error: message, loadingState: 'error', selectedRequest: null });
    }
  },

  fetchRequestsByCardNumber: async (cardNumber: string) => {
    set({ loadingState: 'loading', error: null });
    try {
      const requests = await requestService.getRequestsByCardNumber(cardNumber);
      
      // Resolve card numbers (convert maskedCardId to actual masked card numbers)
      const processedRequests = await resolveCardNumbers(requests);
      
      set({ requests: processedRequests, loadingState: 'success' });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Requests by Card');
      set({ error: message, loadingState: 'error' });
    }
  },

  fetchRequestsByCardNumberPaginated: async (cardNumber: string, params: PaginationParams) => {
    set({ loadingState: 'loading', error: null });
    try {
      const paginatedRequests = await requestService.getRequestsByCardNumberPaginated(cardNumber, params);
      
      // Resolve card numbers (convert maskedCardId to actual masked card numbers)
      const processedContent = await resolveCardNumbers(paginatedRequests.content);
      
      set({ 
        paginatedRequests: {
          ...paginatedRequests,
          content: processedContent
        },
        loadingState: 'success' 
      });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Requests by Card');
      set({ error: message, loadingState: 'error' });
    }
  },

  fetchRequestsByStatus: async (status: RequestStatus) => {
    set({ loadingState: 'loading', error: null });
    try {
      const requests = await requestService.getRequestsByStatus(status);
      
      // Resolve card numbers (convert maskedCardId to actual masked card numbers)
      const processedRequests = await resolveCardNumbers(requests);
      
      set({ requests: processedRequests, loadingState: 'success' });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Requests by Status');
      set({ error: message, loadingState: 'error' });
    }
  },

  fetchRequestsByStatusPaginated: async (status: RequestStatus, params: PaginationParams) => {
    set({ loadingState: 'loading', error: null });
    try {
      const paginatedRequests = await requestService.getRequestsByStatusPaginated(status, params);
      
      // Resolve card numbers (convert maskedCardId to actual masked card numbers)
      const processedContent = await resolveCardNumbers(paginatedRequests.content);
      
      set({ 
        paginatedRequests: {
          ...paginatedRequests,
          content: processedContent
        },
        loadingState: 'success' 
      });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Requests by Status');
      set({ error: message, loadingState: 'error' });
    }
  },

  fetchRequestsByType: async (type: RequestReasonCode) => {
    set({ loadingState: 'loading', error: null });
    try {
      const requests = await requestService.getRequestsByType(type);
      
      // Resolve card numbers (convert maskedCardId to actual masked card numbers)
      const processedRequests = await resolveCardNumbers(requests);
      
      set({ requests: processedRequests, loadingState: 'success' });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Requests by Type');
      set({ error: message, loadingState: 'error' });
    }
  },

  fetchRequestsByTypePaginated: async (type: RequestReasonCode, params: PaginationParams) => {
    set({ loadingState: 'loading', error: null });
    try {
      const paginatedRequests = await requestService.getRequestsByTypePaginated(type, params);
      
      // Resolve card numbers (convert maskedCardId to actual masked card numbers)
      const processedContent = await resolveCardNumbers(paginatedRequests.content);
      
      set({ 
        paginatedRequests: {
          ...paginatedRequests,
          content: processedContent
        },
        loadingState: 'success' 
      });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Requests by Type');
      set({ error: message, loadingState: 'error' });
    }
  },

  fetchPendingRequests: async () => {
    set({ loadingState: 'loading', error: null });
    try {
      const requests = await requestService.getPendingRequests();
      
      // Resolve card numbers (convert maskedCardId to actual masked card numbers)
      const processedRequests = await resolveCardNumbers(requests);
      
      set({ requests: processedRequests, loadingState: 'success' });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Pending Requests');
      set({ error: message, loadingState: 'error' });
    }
  },

  fetchPendingRequestsPaginated: async (params: PaginationParams) => {
    set({ loadingState: 'loading', error: null });
    try {
      const paginatedRequests = await requestService.getPendingRequestsPaginated(params);
      
      // Resolve card numbers (convert maskedCardId to actual masked card numbers)
      const processedContent = await resolveCardNumbers(paginatedRequests.content);
      
      set({ 
        paginatedRequests: {
          ...paginatedRequests,
          content: processedContent
        },
        loadingState: 'success' 
      });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Pending Requests');
      set({ error: message, loadingState: 'error' });
    }
  },

  fetchRequestStats: async () => {
    try {
      const [total, pending, approved, rejected] = await Promise.all([
        requestService.getAllRequests(),
        requestService.getRequestCountByStatus('PEND'),
        requestService.getRequestCountByStatus('APPR'),
        requestService.getRequestCountByStatus('RJCT'),
      ]);

      const requestStats: RequestStats = {
        total: total.length,
        pending,
        approved,
        rejected,
      };

      set({ requestStats });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Request Stats');
      set({ error: message });
    }
  },

  createRequest: async (requestData: CreateCardRequestDTO) => {
    set({ createLoading: true, error: null });
    try {
      const newRequest = await requestService.createRequest(requestData);
      const { requests } = get();
      set({
        requests: [...requests, newRequest],
        createLoading: false,
      });
      return newRequest;
    } catch (error) {
      const { message } = handleApiError(error, 'Create Request');
      set({ error: message, createLoading: false });
      return null;
    }
  },

  updateRequest: async (requestId: number, requestData: UpdateCardRequestDTO) => {
    set({ updateLoading: true, error: null });
    try {
      const updatedRequest = await requestService.updateRequest(requestId, requestData);
      const { requests } = get();
      set({
        requests: requests.map((request) =>
          request.requestId === updatedRequest.requestId ? updatedRequest : request
        ),
        selectedRequest: updatedRequest,
        updateLoading: false,
      });
      return updatedRequest;
    } catch (error) {
      const { message } = handleApiError(error, 'Update Request');
      set({ error: message, updateLoading: false });
      return null;
    }
  },

  processRequest: async (requestId: number, processData: ProcessRequestDTO) => {
    set({ processLoading: true, error: null });
    try {
      const { requests } = get();
      const originalRequest = requests.find((r) => r.requestId === requestId);
      const processedRequest = await requestService.processRequest(requestId, processData);
      
      // Preserve the original masked card number if the response contains the maskedCardId instead
      if (originalRequest && processedRequest.cardNumber !== originalRequest.cardNumber) {
        // If the returned cardNumber looks like a masked card ID (e.g., CRD-M-XXX), use the original
        if (processedRequest.cardNumber.startsWith('CRD-M-') || 
            !processedRequest.cardNumber.includes('*')) {
          processedRequest.cardNumber = originalRequest.cardNumber;
        }
      }
      
      set({
        requests: requests.map((request) =>
          request.requestId === processedRequest.requestId ? processedRequest : request
        ),
        processLoading: false,
      });
      return processedRequest;
    } catch (error) {
      // Log the error but don't show it to the user
      handleApiError(error, 'Process Request');
      set({ processLoading: false });
      return null;
    }
  },

  approveRequest: async (requestId: number, remark?: string) => {
    return get().processRequest(requestId, {
      requestStatusCode: 'APPR',
      remark,
    });
  },

  rejectRequest: async (requestId: number, remark?: string) => {
    return get().processRequest(requestId, {
      requestStatusCode: 'RJCT',
      remark,
    });
  },

  deleteRequest: async (requestId: number) => {
    set({ deleteLoading: true, error: null });
    try {
      await requestService.deleteRequest(requestId);
      const { requests } = get();
      set({
        requests: requests.filter((request) => request.requestId !== requestId),
        selectedRequest: null,
        deleteLoading: false,
      });
      return true;
    } catch (error) {
      const { message } = handleApiError(error, 'Delete Request');
      set({ error: message, deleteLoading: false });
      return false;
    }
  },

  createActivationRequest: async (maskedCardId: string, remark?: string) => {
    return get().createRequest({
      maskedCardId,
      requestReasonCode: 'ACTI',
      remark,
    });
  },

  createClosureRequest: async (maskedCardId: string, remark?: string) => {
    return get().createRequest({
      maskedCardId,
      requestReasonCode: 'CDCL',
      remark,
    });
  },

  setSelectedRequest: (request: CardRequest | null) => {
    set({ selectedRequest: request });
  },

  clearError: () => {
    set({ error: null });
  },

  reset: () => {
    set(initialState);
  },
}));
