/**
 * Test Script for Creating a Card via Backend API
 * This script simulates the frontend's encryption and API call
 */

const crypto = require('crypto');
const https = require('https');
const http = require('http');

// Configuration
const ENCRYPTION_KEY = 'bPRw3dR0xfnHIn3Vr0mFS4BLjEvzDpWPW/0k2+P+72c='; // From .env
const API_URL = 'http://localhost:3000/api/v1/cards';

// Card data to create
const cardData = {
  cardNumber: '4532015112830366',
  expiryDate: '2026-02-28', // Fixed format to YYYY-MM-DD
  cardStatus: 'IACT',
  creditLimit: 50000.00,
  cashLimit: 10000.00,
  availableCreditLimit: 50000.00,
  availableCashLimit: 10000.00
};

/**
 * Encrypts payload using AES-256-GCM
 * Matches the frontend encryption logic
 */
function encryptPayload(data, keyBase64) {
  // Convert data to JSON string
  const jsonString = JSON.stringify(data);
  
  // Decode base64 key
  const key = Buffer.from(keyBase64, 'base64');
  
  if (key.length !== 32) {
    throw new Error('Invalid key length. Expected 32 bytes for AES-256.');
  }
  
  // Generate random IV (12 bytes for GCM)
  const iv = crypto.randomBytes(12);
  
  // Create cipher
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  
  // Encrypt the data
  let encrypted = cipher.update(jsonString, 'utf8');
  encrypted = Buffer.concat([encrypted, cipher.final()]);
  
  // Get authentication tag
  const authTag = cipher.getAuthTag();
  
  // Combine encrypted data and auth tag
  const encryptedWithTag = Buffer.concat([encrypted, authTag]);
  
  // Convert to base64
  const ivBase64 = iv.toString('base64');
  const encryptedBase64 = encryptedWithTag.toString('base64');
  
  // Format: {iv}.{encryptedData}
  return `${ivBase64}.${encryptedBase64}`;
}

/**
 * Create encrypted payload structure
 */
function createEncryptedPayload(data, keyBase64) {
  const encryptedData = encryptPayload(data, keyBase64);
  
  return {
    encryptedData: encryptedData,
    timestamp: new Date().toISOString()
  };
}

/**
 * Make HTTP POST request
 */
function makeRequest(url, data) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const isHttps = urlObj.protocol === 'https:';
    const lib = isHttps ? https : http;
    
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port || (isHttps ? 443 : 80),
      path: urlObj.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(JSON.stringify(data))
      }
    };
    
    const req = lib.request(options, (res) => {
      let responseData = '';
      
      res.on('data', (chunk) => {
        responseData += chunk;
      });
      
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            const parsed = JSON.parse(responseData);
            resolve({ statusCode: res.statusCode, data: parsed });
          } catch (e) {
            resolve({ statusCode: res.statusCode, data: responseData });
          }
        } else {
          reject({
            statusCode: res.statusCode,
            message: responseData
          });
        }
      });
    });
    
    req.on('error', (error) => {
      reject(error);
    });
    
    req.write(JSON.stringify(data));
    req.end();
  });
}

/**
 * Main execution
 */
async function main() {
  try {
    console.log('========================================');
    console.log('Testing Card Creation API');
    console.log('========================================\n');
    
    console.log('1. Card Data:');
    console.log(JSON.stringify(cardData, null, 2));
    console.log();
    
    console.log('2. Encrypting payload...');
    const encryptedPayload = createEncryptedPayload(cardData, ENCRYPTION_KEY);
    console.log('✓ Payload encrypted successfully');
    console.log('   - Encrypted Data Length:', encryptedPayload.encryptedData.length);
    console.log('   - Timestamp:', encryptedPayload.timestamp);
    console.log();
    
    console.log('3. Encrypted Payload Structure:');
    console.log(JSON.stringify({
      encryptedData: encryptedPayload.encryptedData.substring(0, 50) + '...',
      timestamp: encryptedPayload.timestamp
    }, null, 2));
    console.log();
    
    console.log('4. Sending POST request to:', API_URL);
    const response = await makeRequest(API_URL, encryptedPayload);
    
    console.log('\n========================================');
    console.log('✓ SUCCESS!');
    console.log('========================================\n');
    console.log('Status Code:', response.statusCode);
    console.log('\nResponse Data:');
    console.log(JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.error('\n========================================');
    console.error('✗ ERROR!');
    console.error('========================================\n');
    
    if (error.statusCode) {
      console.error('Status Code:', error.statusCode);
      console.error('Error Message:', error.message);
      try {
        const errorData = JSON.parse(error.message);
        console.error('\nError Details:');
        console.error(JSON.stringify(errorData, null, 2));
      } catch (e) {
        // Message is not JSON
      }
    } else {
      console.error('Error:', error.message || error);
    }
    
    console.error('\nTroubleshooting:');
    console.error('1. Make sure backend server is running on http://localhost:3000');
    console.error('2. Verify encryption key matches backend configuration');
    console.error('3. Check backend logs for detailed error messages');
    
    process.exit(1);
  }
}

// Run the script
main();
