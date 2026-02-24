import apiClient from './apiClient';
import {
  Card,
  CardStatus,
  CreateCardDTO,
  UpdateCardDTO,
  PaginatedResponse,
  PaginationParams,
} from '@/types';
// Temporarily disabled - will be needed when backend supports encryption
// import { createEncryptedPayload, EncryptedPayload } from '@/utils/encryption';

/**
 * Card Service
 * Handles all API operations related to cards
 */
class CardService {
  private readonly basePath = '/cards';

  /**
   * Get all cards
   * @returns Promise<Card[]>
   */
  async getAllCards(): Promise<Card[]> {
    const response = await apiClient.get<Card[]>(this.basePath);
    return response.data;
  }

  /**
   * Get card by card number
   * @param cardNumber - The card number
   * @returns Promise<Card>
   */
  async getCardByNumber(cardNumber: string): Promise<Card> {
    const response = await apiClient.get<Card>(`${this.basePath}/${cardNumber}`);
    return response.data;
  }

  /**
   * Get cards by status
   * @param status - Card status code (IACT, CACT, DACT)
   * @returns Promise<Card[]>
   */
  async getCardsByStatus(status: CardStatus): Promise<Card[]> {
    const response = await apiClient.get<Card[]>(`${this.basePath}/status/${status}`);
    return response.data;
  }

  /**
   * Get expired cards
   * @returns Promise<Card[]>
   */
  async getExpiredCards(): Promise<Card[]> {
    const response = await apiClient.get<Card[]>(`${this.basePath}/expired`);
    return response.data;
  }

  /**
   * Get cards expiring soon
   * @param days - Number of days to look ahead (default: 30)
   * @returns Promise<Card[]>
   */
  async getCardsExpiringSoon(days: number = 30): Promise<Card[]> {
    const response = await apiClient.get<Card[]>(`${this.basePath}/expiring`, {
      params: { days },
    });
    return response.data;
  }

  /**
   * Get card count by status
   * @param status - Card status code
   * @returns Promise<number>
   */
  async getCardCountByStatus(status: CardStatus): Promise<number> {
    const response = await apiClient.get<number>(`${this.basePath}/count`, {
      params: { status },
    });
    return response.data;
  }

  /**
   * Create a new card
   * TEMPORARY: Sends plain JSON until backend encryption is implemented
   * @param cardData - Card data
   * @returns Promise<Card>
   */
  async createCard(cardData: CreateCardDTO): Promise<Card> {
    try {
      // TEMPORARY FIX: Send plain JSON instead of encrypted payload
      // TODO: Re-enable encryption once backend supports it
      // Backend expects CreateCardDTO directly, not EncryptedPayload
      
      const response = await apiClient.post<Card>(this.basePath, cardData);
      return response.data;
      
      // OLD CODE (with encryption) - uncomment when backend is ready:
      // const encryptedPayload: EncryptedPayload = await createEncryptedPayload(cardData);
      // const response = await apiClient.post<Card>(this.basePath, encryptedPayload);
      // return response.data;
    } catch (error) {
      console.error('Error creating card:', error);
      throw error;
    }
  }

  /**
   * Update an existing card
   * @param cardNumber - The card number
   * @param cardData - Updated card data
   * @returns Promise<Card>
   */
  async updateCard(cardNumber: string, cardData: UpdateCardDTO): Promise<Card> {
    const response = await apiClient.put<Card>(
      `${this.basePath}/${cardNumber}`,
      cardData
    );
    return response.data;
  }

  /**
   * Update card status only
   * @param cardNumber - The card number
   * @param status - New status
   * @returns Promise<Card>
   */
  async updateCardStatus(cardNumber: string, status: CardStatus): Promise<Card> {
    const response = await apiClient.patch<Card>(
      `${this.basePath}/${cardNumber}/status`,
      null,
      { params: { status } }
    );
    return response.data;
  }

  /**
   * Delete a card
   * @param cardNumber - The card number to delete
   * @returns Promise<void>
   */
  async deleteCard(cardNumber: string): Promise<void> {
    await apiClient.delete(`${this.basePath}/${cardNumber}`);
  }

  /**
   * Activate a card
   * @param cardNumber - The card number
   * @returns Promise<Card>
   */
  async activateCard(cardNumber: string): Promise<Card> {
    return this.updateCardStatus(cardNumber, 'CACT');
  }

  /**
   * Deactivate a card
   * @param cardNumber - The card number
   * @returns Promise<Card>
   */
  async deactivateCard(cardNumber: string): Promise<Card> {
    return this.updateCardStatus(cardNumber, 'DACT');
  }

  /**
   * Search cards by partial card number or status
   * @param searchTerm - Search term
   * @returns Promise<Card[]>
   */
  async searchCards(searchTerm: string): Promise<Card[]> {
    const allCards = await this.getAllCards();
    const term = searchTerm.toLowerCase();

    return allCards.filter(
      (card) =>
        card.cardNumber.toLowerCase().includes(term) ||
        card.cardStatus.toLowerCase().includes(term) ||
        card.cardStatusDescription.toLowerCase().includes(term)
    );
  }

  /**
   * Get all cards with pagination
   * @param params - Pagination parameters
   * @returns Promise<PaginatedResponse<Card>>
   */
  async getAllCardsPaginated(params: PaginationParams): Promise<PaginatedResponse<Card>> {
    const response = await apiClient.get<PaginatedResponse<Card>>(`${this.basePath}/paginated`, {
      params: { page: params.page, size: params.pageSize },
    });
    return response.data;
  }

  /**
   * Get cards by status with pagination
   * @param status - Card status code
   * @param params - Pagination parameters
   * @returns Promise<PaginatedResponse<Card>>
   */
  async getCardsByStatusPaginated(
    status: CardStatus,
    params: PaginationParams
  ): Promise<PaginatedResponse<Card>> {
    const response = await apiClient.get<PaginatedResponse<Card>>(
      `${this.basePath}/status/${status}/paginated`,
      { params: { page: params.page, size: params.pageSize } }
    );
    return response.data;
  }

  /**
   * Get expired cards with pagination
   * @param params - Pagination parameters
   * @returns Promise<PaginatedResponse<Card>>
   */
  async getExpiredCardsPaginated(params: PaginationParams): Promise<PaginatedResponse<Card>> {
    const response = await apiClient.get<PaginatedResponse<Card>>(`${this.basePath}/expired/paginated`, {
      params: { page: params.page, size: params.pageSize },
    });
    return response.data;
  }

  /**
   * Get cards expiring soon with pagination
   * @param days - Number of days to look ahead (default: 30)
   * @param params - Pagination parameters
   * @returns Promise<PaginatedResponse<Card>>
   */
  async getCardsExpiringSoonPaginated(
    days: number = 30,
    params: PaginationParams
  ): Promise<PaginatedResponse<Card>> {
    const response = await apiClient.get<PaginatedResponse<Card>>(`${this.basePath}/expiring/paginated`, {
      params: { days, page: params.page, size: params.pageSize },
    });
    return response.data;
  }
}

// Export singleton instance
export const cardService = new CardService();
export default cardService;
