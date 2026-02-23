/**
 * Encryption Utility for Card Data
 * Uses AES-256-GCM for secure encryption/decryption
 * 
 * Flow:
 * 1. Frontend encrypts entire payload before sending to backend
 * 2. Backend decrypts payload
 * 3. Backend re-encrypts ONLY card number for database storage
 */

/**
 * Configuration for encryption
 */
const ENCRYPTION_CONFIG = {
  algorithm: 'AES-GCM' as const,
  keyLength: 256,
  ivLength: 12, // 96 bits recommended for GCM
  tagLength: 128, // 128 bits authentication tag
};

/**
 * Converts a base64 string to ArrayBuffer
 */
function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Converts ArrayBuffer to base64 string
 */
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const binaryString = String.fromCharCode(...bytes);
  return btoa(binaryString);
}

/**
 * Derives a CryptoKey from a base64 encoded key string
 */
async function deriveKey(keyString: string): Promise<CryptoKey> {
  try {
    const keyData = base64ToArrayBuffer(keyString);
    
    return await window.crypto.subtle.importKey(
      'raw',
      keyData,
      { name: ENCRYPTION_CONFIG.algorithm, length: ENCRYPTION_CONFIG.keyLength },
      false,
      ['encrypt', 'decrypt']
    );
  } catch (error) {
    console.error('Error deriving encryption key:', error);
    throw new Error('Failed to derive encryption key');
  }
}

/**
 * Generates a random Initialization Vector (IV)
 */
function generateIV(): ArrayBuffer {
  return window.crypto.getRandomValues(new Uint8Array(ENCRYPTION_CONFIG.ivLength)).buffer;
}

/**
 * Encrypts data using AES-256-GCM
 * 
 * @param data - The data object to encrypt
 * @param keyString - Base64 encoded encryption key
 * @returns Base64 encoded encrypted data with format: {iv}.{encryptedData}
 */
export async function encryptPayload<T>(data: T, keyString: string): Promise<string> {
  try {
    // Validate input
    if (!data) {
      throw new Error('Data to encrypt cannot be empty');
    }
    
    if (!keyString || keyString.trim() === '') {
      throw new Error('Encryption key is required');
    }

    // Convert data to JSON string
    const jsonString = JSON.stringify(data);
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(jsonString).buffer;

    // Derive crypto key
    const cryptoKey = await deriveKey(keyString);

    // Generate random IV
    const iv = generateIV();

    // Encrypt the data
    const encryptedBuffer = await window.crypto.subtle.encrypt(
      {
        name: ENCRYPTION_CONFIG.algorithm,
        iv: iv,
        tagLength: ENCRYPTION_CONFIG.tagLength,
      },
      cryptoKey,
      dataBuffer
    );

    // Combine IV and encrypted data: {iv}.{encryptedData}
    const ivBase64 = arrayBufferToBase64(iv);
    const encryptedBase64 = arrayBufferToBase64(encryptedBuffer);

    return `${ivBase64}.${encryptedBase64}`;
  } catch (error) {
    console.error('Encryption error:', error);
    throw new Error(`Failed to encrypt payload: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Decrypts data using AES-256-GCM
 * 
 * @param encryptedData - Base64 encoded encrypted data with format: {iv}.{encryptedData}
 * @param keyString - Base64 encoded encryption key
 * @returns Decrypted data object
 */
export async function decryptPayload<T>(encryptedData: string, keyString: string): Promise<T> {
  try {
    // Validate input
    if (!encryptedData || encryptedData.trim() === '') {
      throw new Error('Encrypted data cannot be empty');
    }

    if (!keyString || keyString.trim() === '') {
      throw new Error('Encryption key is required');
    }

    // Split IV and encrypted data
    const parts = encryptedData.split('.');
    if (parts.length !== 2) {
      throw new Error('Invalid encrypted data format. Expected: {iv}.{encryptedData}');
    }

    const [ivBase64, encryptedBase64] = parts;

    // Convert from base64
    const iv = base64ToArrayBuffer(ivBase64);
    const encryptedBuffer = base64ToArrayBuffer(encryptedBase64);

    // Derive crypto key
    const cryptoKey = await deriveKey(keyString);

    // Decrypt the data
    const decryptedBuffer = await window.crypto.subtle.decrypt(
      {
        name: ENCRYPTION_CONFIG.algorithm,
        iv: iv,
        tagLength: ENCRYPTION_CONFIG.tagLength,
      },
      cryptoKey,
      encryptedBuffer
    );

    // Convert buffer to string
    const decoder = new TextDecoder();
    const jsonString = decoder.decode(decryptedBuffer);

    // Parse JSON
    return JSON.parse(jsonString) as T;
  } catch (error) {
    console.error('Decryption error:', error);
    throw new Error(`Failed to decrypt payload: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

/**
 * Gets the encryption key from environment variables
 */
export function getEncryptionKey(): string {
  const key = import.meta.env.VITE_ENCRYPTION_KEY;
  
  if (!key || key.trim() === '') {
    throw new Error(
      'Encryption key not found. Please set VITE_ENCRYPTION_KEY in your .env file'
    );
  }
  
  return key;
}

/**
 * Validates that the encryption key is properly formatted
 */
export function validateEncryptionKey(key: string): boolean {
  try {
    // Decode base64 key
    const keyData = base64ToArrayBuffer(key);
    
    // Check key length (should be 32 bytes for AES-256)
    return keyData.byteLength === 32;
  } catch (error) {
    return false;
  }
}

/**
 * Utility to generate a new encryption key (for development/setup only)
 * DO NOT use this in production - generate keys securely on server
 */
export async function generateEncryptionKey(): Promise<string> {
  const keyBuffer = window.crypto.getRandomValues(new Uint8Array(32)).buffer;
  return arrayBufferToBase64(keyBuffer);
}

/**
 * Type for encrypted payload structure sent to backend
 */
export interface EncryptedPayload {
  encryptedData: string;
  timestamp: string;
}

/**
 * Creates an encrypted payload with metadata
 */
export async function createEncryptedPayload<T>(data: T): Promise<EncryptedPayload> {
  const key = getEncryptionKey();
  const encryptedData = await encryptPayload(data, key);
  
  return {
    encryptedData,
    timestamp: new Date().toISOString(),
  };
}
