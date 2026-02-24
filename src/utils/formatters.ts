import { format, formatDistance, parseISO, isValid } from 'date-fns';

/**
 * Format currency amount
 */
export const formatCurrency = (
  amount: number,
  currency: string = 'USD'
): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(amount);
};

/**
 * Format date to readable string
 */
export const formatDate = (
  dateString: string,
  formatStr: string = 'MMM dd, yyyy'
): string => {
  try {
    const date = parseISO(dateString);
    if (!isValid(date)) {
      return 'Invalid date';
    }
    return format(date, formatStr);
  } catch (error) {
    return 'Invalid date';
  }
};

/**
 * Format date to ISO string (YYYY-MM-DD)
 */
export const formatDateToISO = (date: Date): string => {
  return format(date, 'yyyy-MM-dd');
};

/**
 * Format date time to readable string
 */
export const formatDateTime = (
  dateString: string,
  formatStr: string = 'MMM dd, yyyy HH:mm'
): string => {
  try {
    const date = parseISO(dateString);
    if (!isValid(date)) {
      return 'Invalid date';
    }
    return format(date, formatStr);
  } catch (error) {
    return 'Invalid date';
  }
};

/**
 * Format expiry date to MM/yyyy format
 */
export const formatExpiryDate = (dateString: string): string => {
  try {
    const date = parseISO(dateString);
    if (!isValid(date)) {
      return 'Invalid date';
    }
    return format(date, 'MM/yyyy');
  } catch (error) {
    return 'Invalid date';
  }
};

/**
 * Format relative time (e.g., "2 days ago")
 */
export const formatRelativeTime = (dateString: string): string => {
  try {
    const date = parseISO(dateString);
    if (!isValid(date)) {
      return 'Invalid date';
    }
    return formatDistance(date, new Date(), { addSuffix: true });
  } catch (error) {
    return 'Invalid date';
  }
};

/**
 * Mask card number (show first 6 and last 4 digits)
 */
export const maskCardNumber = (cardNumber: string): string => {
  if (!cardNumber || cardNumber.length < 10) {
    return cardNumber;
  }

  // If it's already masked (contains asterisks), return as-is
  if (cardNumber.includes('*')) {
    return cardNumber;
  }

  // If it's a masked card ID (encrypted format or starts with CRD-M-), return generic masked display
  // Check if it contains non-numeric characters (except spaces/dashes) which indicates it's encrypted
  const hasNonNumericChars = /[^0-9\s-]/.test(cardNumber);
  const startsWithCRDM = cardNumber.startsWith('CRD-M-');
  
  if (hasNonNumericChars || startsWithCRDM) {
    console.warn('Warning: Received encrypted masked card ID instead of card number:', cardNumber);
    return '****** ****** ****'; // Return generic masked display
  }

  // Otherwise, mask the card number (should be numeric)
  const cleanNumber = cardNumber.replace(/\s|-/g, ''); // Remove spaces and dashes
  if (cleanNumber.length < 10) {
    return cardNumber;
  }
  
  const first6 = cleanNumber.slice(0, 6);
  const last4 = cleanNumber.slice(-4);
  const middle = '*'.repeat(Math.max(0, cleanNumber.length - 10));

  return `${first6}${middle}${last4}`;
};

/**
 * Format card number with spaces (e.g., "1234 5678 9012 3456")
 */
export const formatCardNumberWithSpaces = (cardNumber: string): string => {
  return cardNumber.replace(/(\d{4})/g, '$1 ').trim();
};

/**
 * Format percentage
 */
export const formatPercentage = (value: number, decimals: number = 1): string => {
  return `${value.toFixed(decimals)}%`;
};

/**
 * Calculate percentage
 */
export const calculatePercentage = (value: number, total: number): number => {
  if (total === 0) return 0;
  return (value / total) * 100;
};

/**
 * Format large numbers with K, M, B suffixes
 */
export const formatCompactNumber = (num: number): string => {
  if (num >= 1000000000) {
    return (num / 1000000000).toFixed(1) + 'B';
  }
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

/**
 * Get status badge color
 */
export const getStatusColor = (
  status: string
): 'success' | 'warning' | 'danger' | 'info' => {
  switch (status) {
    case 'CACT':
    case 'APPR':
      return 'success';
    case 'IACT':
    case 'PEND':
      return 'warning';
    case 'DACT':
    case 'RJCT':
      return 'danger';
    default:
      return 'info';
  }
};

/**
 * Capitalize first letter
 */
export const capitalize = (str: string): string => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

/**
 * Truncate text with ellipsis
 */
export const truncate = (text: string, maxLength: number): string => {
  if (!text || text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
};

/**
 * Get initials from name
 */
export const getInitials = (name: string): string => {
  if (!name) return '';
  
  const parts = name.trim().split(' ');
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};

/**
 * Format file size
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
};

/**
 * Debounce function
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
};

/**
 * Check if card is expiring soon
 */
export const isCardExpiringSoon = (
  expiryDate: string,
  days: number = 30
): boolean => {
  try {
    const expiry = parseISO(expiryDate);
    const today = new Date();
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + days);

    return expiry >= today && expiry <= futureDate;
  } catch (error) {
    return false;
  }
};

/**
 * Check if card is expired
 */
export const isCardExpired = (expiryDate: string): boolean => {
  try {
    const expiry = parseISO(expiryDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return expiry < today;
  } catch (error) {
    return false;
  }
};

/**
 * Calculate days until expiry
 */
export const getDaysUntilExpiry = (expiryDate: string): number => {
  try {
    const expiry = parseISO(expiryDate);
    const today = new Date();
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    return diffDays;
  } catch (error) {
    return 0;
  }
};
