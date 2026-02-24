import { CardRequest } from '@/types';
import { cardService } from '@/api';

/**
 * Cache for storing maskedCardId -> masked card number mappings
 */
const cardNumberCache = new Map<string, string>();

/**
 * Resolves the actual masked card number for a request
 * Uses the request.maskedCardId to find the matching card and get its proper cardNumber
 */
export const resolveCardNumber = async (request: CardRequest): Promise<CardRequest> => {
  // If cardNumber already looks correct (contains asterisks), return as-is
  if (request.cardNumber.includes('*')) {
    return request;
  }

  // Use the maskedCardId field to lookup the card
  const maskedCardId = request.maskedCardId;
  
  // Check cache first
  if (cardNumberCache.has(maskedCardId)) {
    return {
      ...request,
      cardNumber: cardNumberCache.get(maskedCardId)!,
    };
  }

  try {
    // Fetch all cards and find the matching one by maskedCardId
    const allCards = await cardService.getAllCards();
    const matchingCard = allCards.find(card => card.maskedCardId === maskedCardId);

    if (matchingCard) {
      // Cache the result
      cardNumberCache.set(maskedCardId, matchingCard.cardNumber);
      
      return {
        ...request,
        cardNumber: matchingCard.cardNumber,
      };
    }
  } catch (error) {
    console.error('Error resolving card number for maskedCardId:', maskedCardId, error);
  }

  // If we couldn't resolve it, return the original request
  // The maskCardNumber function will handle it gracefully
  return request;
};

/**
 * Resolves card numbers for an array of requests
 * Uses the maskedCardId field to lookup proper masked card numbers from cards
 * Backend returns maskedCardId and encrypted cardNumber - this function replaces encrypted with masked
 */
export const resolveCardNumbers = async (requests: CardRequest[]): Promise<CardRequest[]> => {
  if (!requests || requests.length === 0) {
    return requests;
  }

  console.log('=== Card Number Resolution Start ===');
  console.log('Total requests to process:', requests.length);
  
  // Check sample request structure
  const sampleRequest = requests[0];
  console.log('Sample request structure:', {
    requestId: sampleRequest.requestId,
    maskedCardId: sampleRequest.maskedCardId,
    cardNumber: sampleRequest.cardNumber,
    cardNumberLength: sampleRequest.cardNumber?.length,
    hasAsterisk: sampleRequest.cardNumber?.includes('*')
  });

  // Process requests that need resolution (cardNumber doesn't contain asterisks)
  const needsResolution = requests.filter(req => !req.cardNumber.includes('*'));

  if (needsResolution.length === 0) {
    console.log('✓ All requests already have proper masked card numbers');
    return requests;
  }

  console.log(`⚠ ${needsResolution.length} requests need resolution`);

  // Fetch all cards once for efficiency
  try {
    console.log('Fetching all cards from backend...');
    const allCards = await cardService.getAllCards();
    console.log(`✓ Fetched ${allCards.length} cards`);
    
    if (allCards.length === 0) {
      console.warn('⚠ No cards returned from backend!');
      return requests;
    }

    // Check sample card structure
    const sampleCard = allCards[0];
    console.log('=== RAW BACKEND CARD DATA ===');
    console.log('Full first card:', JSON.stringify(sampleCard, null, 2));
    console.log('All card field names:', Object.keys(sampleCard));
    console.log('Sample card structure:', {
      maskedCardId: sampleCard.maskedCardId,
      cardNumber: sampleCard.cardNumber,
      cardNumberLength: sampleCard.cardNumber?.length,
      hasAsterisk: sampleCard.cardNumber?.includes('*')
    });
    
    // Create a map: maskedCardId -> cardNumber (masked format like 123456******8765)
    const cardMap = new Map(allCards.map(card => [card.maskedCardId, card.cardNumber]));
    console.log(`✓ Created card mapping with ${cardMap.size} entries`);

    // Show first few mappings for debugging
    const firstMappings = Array.from(cardMap.entries()).slice(0, 3);
    console.log('Sample mappings:', firstMappings.map(([id, num]) => ({
      maskedCardId: id,
      cardNumber: num
    })));

    // Update cache
    cardMap.forEach((cardNumber, maskedCardId) => {
      cardNumberCache.set(maskedCardId, cardNumber);
    });

    // Resolve all requests by looking up the maskedCardId in the card map
    let resolvedCount = 0;
    let notFoundCount = 0;
    
    const resolved = requests.map(request => {
      // Already properly masked - return as-is
      if (request.cardNumber.includes('*')) {
        return request;
      }
      
      // Use the request.maskedCardId to look up the card
      // and get the actual masked card number
      const maskedCardId = request.maskedCardId;
      
      console.log(`🔍 Looking up request ${request.requestId}:`);
      console.log(`   maskedCardId from request: "${maskedCardId}"`);
      console.log(`   maskedCardId type: ${typeof maskedCardId}`);
      console.log(`   maskedCardId exists in map: ${cardMap.has(maskedCardId)}`);
      
      const resolvedCardNumber = cardMap.get(maskedCardId);
      
      if (resolvedCardNumber) {
        resolvedCount++;
        console.log(`✓ Request ${request.requestId}: ${maskedCardId} → ${resolvedCardNumber}`);
        return { ...request, cardNumber: resolvedCardNumber };
      } else {
        notFoundCount++;
        console.warn(`✗ Request ${request.requestId}: No match found for maskedCardId "${maskedCardId}"`);
        console.warn('  Available maskedCardIds:', Array.from(cardMap.keys()).slice(0, 5));
        console.warn('  First available key type:', typeof Array.from(cardMap.keys())[0]);
      }
      
      return request;
    });

    console.log('=== Resolution Summary ===');
    console.log(`✓ Successfully resolved: ${resolvedCount}`);
    console.log(`✗ Not found: ${notFoundCount}`);
    console.log('=== Card Number Resolution End ===');
    
    return resolved;
  } catch (error) {
    console.error('❌ Error batch resolving card numbers:', error);
    return requests;
  }
};

/**
 * Clears the card number cache
 * Call this when cards are updated to ensure fresh data
 */
export const clearCardNumberCache = () => {
  cardNumberCache.clear();
};
