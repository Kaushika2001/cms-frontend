import apiClient from './apiClient';
import {
  CardRequest,
  RequestStatus,
  RequestReasonCode,
  CreateCardRequestDTO,
  UpdateCardRequestDTO,
  ProcessRequestDTO,
} from '@/types';

/**
 * Request Service
 * Handles all API operations related to card requests
 */
class RequestService {
  private readonly basePath = '/requests';

  /**
   * Get all requests
   * @returns Promise<CardRequest[]>
   */
  async getAllRequests(): Promise<CardRequest[]> {
    const response = await apiClient.get<CardRequest[]>(this.basePath);
    return response.data;
  }

  /**
   * Get request by ID
   * @param requestId - The request ID
   * @returns Promise<CardRequest>
   */
  async getRequestById(requestId: number): Promise<CardRequest> {
    const response = await apiClient.get<CardRequest>(
      `${this.basePath}/${requestId}`
    );
    return response.data;
  }

  /**
   * Get requests by card number
   * @param cardNumber - The card number
   * @returns Promise<CardRequest[]>
   */
  async getRequestsByCardNumber(cardNumber: string): Promise<CardRequest[]> {
    const response = await apiClient.get<CardRequest[]>(
      `${this.basePath}/card/${cardNumber}`
    );
    return response.data;
  }

  /**
   * Get requests by status
   * @param status - Request status code (PEND, APPR, RJCT)
   * @returns Promise<CardRequest[]>
   */
  async getRequestsByStatus(status: RequestStatus): Promise<CardRequest[]> {
    const response = await apiClient.get<CardRequest[]>(
      `${this.basePath}/status/${status}`
    );
    return response.data;
  }

  /**
   * Get requests by type (reason code)
   * @param type - Request type (ACTI, CDCL)
   * @returns Promise<CardRequest[]>
   */
  async getRequestsByType(type: RequestReasonCode): Promise<CardRequest[]> {
    const response = await apiClient.get<CardRequest[]>(
      `${this.basePath}/type/${type}`
    );
    return response.data;
  }

  /**
   * Get pending requests
   * @returns Promise<CardRequest[]>
   */
  async getPendingRequests(): Promise<CardRequest[]> {
    const response = await apiClient.get<CardRequest[]>(
      `${this.basePath}/pending`
    );
    return response.data;
  }

  /**
   * Get request count by status
   * @param status - Request status code
   * @returns Promise<number>
   */
  async getRequestCountByStatus(status: RequestStatus): Promise<number> {
    const response = await apiClient.get<number>(`${this.basePath}/count`, {
      params: { status },
    });
    return response.data;
  }

  /**
   * Create a new request
   * @param requestData - Request data
   * @returns Promise<CardRequest>
   */
  async createRequest(requestData: CreateCardRequestDTO): Promise<CardRequest> {
    console.log('=== Creating Request ===');
    console.log('Request payload:', JSON.stringify(requestData, null, 2));
    console.log('Endpoint:', this.basePath);
    
    try {
      const response = await apiClient.post<CardRequest>(
        this.basePath,
        requestData
      );
      console.log('✅ Request created successfully:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('❌ Request creation failed');
      console.error('Error details:', error.response?.data || error.message);
      console.error('Status code:', error.response?.status);
      throw error;
    }
  }

  /**
   * Update an existing request
   * @param requestId - The request ID
   * @param requestData - Updated request data
   * @returns Promise<CardRequest>
   */
  async updateRequest(
    requestId: number,
    requestData: UpdateCardRequestDTO
  ): Promise<CardRequest> {
    const response = await apiClient.put<CardRequest>(
      `${this.basePath}/${requestId}`,
      requestData
    );
    return response.data;
  }

  /**
   * Process a request (approve or reject)
   * @param requestId - The request ID
   * @param processData - Process data (status and remark)
   * @returns Promise<CardRequest>
   */
  async processRequest(
    requestId: number,
    processData: ProcessRequestDTO
  ): Promise<CardRequest> {
    const response = await apiClient.post<CardRequest>(
      `${this.basePath}/${requestId}/process`,
      processData
    );
    return response.data;
  }

  /**
   * Approve a request
   * @param requestId - The request ID
   * @param remark - Optional remark
   * @returns Promise<CardRequest>
   */
  async approveRequest(
    requestId: number,
    remark?: string
  ): Promise<CardRequest> {
    return this.processRequest(requestId, {
      requestStatusCode: 'APPR',
      remark,
    });
  }

  /**
   * Reject a request
   * @param requestId - The request ID
   * @param remark - Optional remark
   * @returns Promise<CardRequest>
   */
  async rejectRequest(
    requestId: number,
    remark?: string
  ): Promise<CardRequest> {
    return this.processRequest(requestId, {
      requestStatusCode: 'RJCT',
      remark,
    });
  }

  /**
   * Delete a request
   * @param requestId - The request ID to delete
   * @returns Promise<void>
   */
  async deleteRequest(requestId: number): Promise<void> {
    await apiClient.delete(`${this.basePath}/${requestId}`);
  }

  /**
   * Create activation request
   * @param maskedCardId - The masked card ID
   * @param remark - Optional remark
   * @returns Promise<CardRequest>
   */
  async createActivationRequest(
    maskedCardId: string,
    remark?: string
  ): Promise<CardRequest> {
    return this.createRequest({
      maskedCardId,
      requestReasonCode: 'ACTI',
      remark,
    });
  }

  /**
   * Create closure request
   * @param maskedCardId - The masked card ID
   * @param remark - Optional remark
   * @returns Promise<CardRequest>
   */
  async createClosureRequest(
    maskedCardId: string,
    remark?: string
  ): Promise<CardRequest> {
    return this.createRequest({
      maskedCardId,
      requestReasonCode: 'CDCL',
      remark,
    });
  }

  /**
   * Search requests
   * @param searchTerm - Search term
   * @returns Promise<CardRequest[]>
   */
  async searchRequests(searchTerm: string): Promise<CardRequest[]> {
    const allRequests = await this.getAllRequests();
    const term = searchTerm.toLowerCase();

    return allRequests.filter(
      (request) =>
        request.cardNumber.toLowerCase().includes(term) ||
        request.requestStatusDescription.toLowerCase().includes(term) ||
        request.requestReasonDescription.toLowerCase().includes(term) ||
        request.remark?.toLowerCase().includes(term)
    );
  }
}

// Export singleton instance
export const requestService = new RequestService();
export default requestService;
