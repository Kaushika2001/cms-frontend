import { create } from 'zustand';
import {
  Card,
  CardStatus,
  CreateCardDTO,
  UpdateCardDTO,
  LoadingState,
  CardStats,
  PaginatedResponse,
  PaginationParams,
} from '@/types';
import { cardService } from '@/api';
import { handleApiError } from '@/utils';

interface CardState {
  // Data
  cards: Card[];
  selectedCard: Card | null;
  cardStats: CardStats | null;
  paginatedCards: PaginatedResponse<Card> | null;

  // Loading states
  loadingState: LoadingState;
  createLoading: boolean;
  updateLoading: boolean;
  deleteLoading: boolean;

  // Error state
  error: string | null;

  // Actions
  fetchCards: () => Promise<void>;
  fetchCardsPaginated: (params: PaginationParams) => Promise<void>;
  fetchCardByNumber: (cardNumber: string) => Promise<void>;
  fetchCardsByStatus: (status: CardStatus) => Promise<void>;
  fetchCardsByStatusPaginated: (status: CardStatus, params: PaginationParams) => Promise<void>;
  fetchExpiredCards: () => Promise<void>;
  fetchExpiredCardsPaginated: (params: PaginationParams) => Promise<void>;
  fetchCardsExpiringSoon: (days?: number) => Promise<void>;
  fetchCardsExpiringSoonPaginated: (days: number, params: PaginationParams) => Promise<void>;
  fetchCardStats: () => Promise<void>;
  createCard: (cardData: CreateCardDTO) => Promise<Card | null>;
  updateCard: (cardNumber: string, cardData: UpdateCardDTO) => Promise<Card | null>;
  updateCardStatus: (cardNumber: string, status: CardStatus) => Promise<Card | null>;
  deleteCard: (cardNumber: string) => Promise<boolean>;
  activateCard: (cardNumber: string) => Promise<Card | null>;
  deactivateCard: (cardNumber: string) => Promise<Card | null>;
  setSelectedCard: (card: Card | null) => void;
  clearError: () => void;
  reset: () => void;
}

const initialState = {
  cards: [],
  selectedCard: null,
  cardStats: null,
  paginatedCards: null,
  loadingState: 'idle' as LoadingState,
  createLoading: false,
  updateLoading: false,
  deleteLoading: false,
  error: null,
};

export const useCardStore = create<CardState>((set, get) => ({
  ...initialState,

  fetchCards: async () => {
    set({ loadingState: 'loading', error: null });
    try {
      const cards = await cardService.getAllCards();
      set({ cards, loadingState: 'success' });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Cards');
      set({ error: message, loadingState: 'error' });
    }
  },

  fetchCardsPaginated: async (params: PaginationParams) => {
    set({ loadingState: 'loading', error: null });
    try {
      const paginatedCards = await cardService.getAllCardsPaginated(params);
      set({ paginatedCards, loadingState: 'success' });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Cards');
      set({ error: message, loadingState: 'error' });
    }
  },

  fetchCardByNumber: async (cardNumber: string) => {
    set({ loadingState: 'loading', error: null });
    try {
      const card = await cardService.getCardByNumber(cardNumber);
      set({ selectedCard: card, loadingState: 'success' });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Card');
      set({ error: message, loadingState: 'error', selectedCard: null });
    }
  },

  fetchCardsByStatus: async (status: CardStatus) => {
    set({ loadingState: 'loading', error: null });
    try {
      const cards = await cardService.getCardsByStatus(status);
      set({ cards, loadingState: 'success' });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Cards by Status');
      set({ error: message, loadingState: 'error' });
    }
  },

  fetchCardsByStatusPaginated: async (status: CardStatus, params: PaginationParams) => {
    set({ loadingState: 'loading', error: null });
    try {
      const paginatedCards = await cardService.getCardsByStatusPaginated(status, params);
      set({ paginatedCards, loadingState: 'success' });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Cards by Status');
      set({ error: message, loadingState: 'error' });
    }
  },

  fetchExpiredCards: async () => {
    set({ loadingState: 'loading', error: null });
    try {
      const cards = await cardService.getExpiredCards();
      set({ cards, loadingState: 'success' });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Expired Cards');
      set({ error: message, loadingState: 'error' });
    }
  },

  fetchExpiredCardsPaginated: async (params: PaginationParams) => {
    set({ loadingState: 'loading', error: null });
    try {
      const paginatedCards = await cardService.getExpiredCardsPaginated(params);
      set({ paginatedCards, loadingState: 'success' });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Expired Cards');
      set({ error: message, loadingState: 'error' });
    }
  },

  fetchCardsExpiringSoon: async (days = 30) => {
    set({ loadingState: 'loading', error: null });
    try {
      const cards = await cardService.getCardsExpiringSoon(days);
      set({ cards, loadingState: 'success' });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Expiring Cards');
      set({ error: message, loadingState: 'error' });
    }
  },

  fetchCardsExpiringSoonPaginated: async (days: number = 30, params: PaginationParams) => {
    set({ loadingState: 'loading', error: null });
    try {
      const paginatedCards = await cardService.getCardsExpiringSoonPaginated(days, params);
      set({ paginatedCards, loadingState: 'success' });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Expiring Cards');
      set({ error: message, loadingState: 'error' });
    }
  },

  fetchCardStats: async () => {
    try {
      const [total, active, inactive, deactivated] = await Promise.all([
        cardService.getAllCards(),
        cardService.getCardCountByStatus('CACT'),
        cardService.getCardCountByStatus('IACT'),
        cardService.getCardCountByStatus('DACT'),
      ]);

      const expired = await cardService.getExpiredCards();
      const expiringSoon = await cardService.getCardsExpiringSoon(30);

      const cardStats: CardStats = {
        total: total.length,
        active,
        inactive,
        deactivated,
        expired: expired.length,
        expiringSoon: expiringSoon.length,
      };

      set({ cardStats });
    } catch (error) {
      const { message } = handleApiError(error, 'Fetch Card Stats');
      set({ error: message });
    }
  },

  createCard: async (cardData: CreateCardDTO) => {
    set({ createLoading: true, error: null });
    try {
      const newCard = await cardService.createCard(cardData);
      const { cards } = get();
      set({
        cards: [...cards, newCard],
        createLoading: false,
      });
      return newCard;
    } catch (error) {
      const { message } = handleApiError(error, 'Create Card');
      set({ error: message, createLoading: false });
      return null;
    }
  },

  updateCard: async (cardNumber: string, cardData: UpdateCardDTO) => {
    set({ updateLoading: true, error: null });
    try {
      const updatedCard = await cardService.updateCard(cardNumber, cardData);
      const { cards } = get();
      set({
        cards: cards.map((card) =>
          card.cardNumber === updatedCard.cardNumber ? updatedCard : card
        ),
        selectedCard: updatedCard,
        updateLoading: false,
      });
      return updatedCard;
    } catch (error) {
      const { message } = handleApiError(error, 'Update Card');
      set({ error: message, updateLoading: false });
      return null;
    }
  },

  updateCardStatus: async (cardNumber: string, status: CardStatus) => {
    set({ updateLoading: true, error: null });
    try {
      const updatedCard = await cardService.updateCardStatus(cardNumber, status);
      const { cards } = get();
      set({
        cards: cards.map((card) =>
          card.cardNumber === updatedCard.cardNumber ? updatedCard : card
        ),
        selectedCard: updatedCard,
        updateLoading: false,
      });
      return updatedCard;
    } catch (error) {
      const { message } = handleApiError(error, 'Update Card Status');
      set({ error: message, updateLoading: false });
      return null;
    }
  },

  deleteCard: async (cardNumber: string) => {
    set({ deleteLoading: true, error: null });
    try {
      await cardService.deleteCard(cardNumber);
      const { cards } = get();
      set({
        cards: cards.filter((card) => card.cardNumber !== cardNumber),
        selectedCard: null,
        deleteLoading: false,
      });
      return true;
    } catch (error) {
      const { message } = handleApiError(error, 'Delete Card');
      set({ error: message, deleteLoading: false });
      return false;
    }
  },

  activateCard: async (cardNumber: string) => {
    return get().updateCardStatus(cardNumber, 'CACT');
  },

  deactivateCard: async (cardNumber: string) => {
    return get().updateCardStatus(cardNumber, 'DACT');
  },

  setSelectedCard: (card: Card | null) => {
    set({ selectedCard: card });
  },

  clearError: () => {
    set({ error: null });
  },

  reset: () => {
    set(initialState);
  },
}));
