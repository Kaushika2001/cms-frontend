/**
 * Test Script for Creating a Card - Plain JSON Version
 * Use this if backend is not yet configured for encryption
 */

const http = require('http');

// Configuration
const API_URL = 'http://localhost:3000/api/v1/cards';

// Card data to create (with correct date format)
// Generate a random card number to avoid conflicts
const randomCardNumber = '4532' + Math.floor(Math.random() * 1000000000000).toString().padStart(12, '0');

const cardData = {
  cardNumber: randomCardNumber,
  expiryDate: '02-2026', // MM-YYYY format as required by backend
  cardStatus: 'IACT',
  creditLimit: 50000.00,
  cashLimit: 10000.00,
  availableCreditLimit: 50000.00,
  availableCashLimit: 10000.00
};

/**
 * Make HTTP POST request
 */
function makeRequest(url, data) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const postData = JSON.stringify(data);
    
    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port || 80,
      path: urlObj.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
      }
    };
    
    const req = http.request(options, (res) => {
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
    
    req.write(postData);
    req.end();
  });
}

/**
 * Main execution
 */
async function main() {
  try {
    console.log('========================================');
    console.log('Testing Card Creation API (Plain JSON)');
    console.log('========================================\n');
    
    console.log('1. Card Data:');
    console.log(JSON.stringify(cardData, null, 2));
    console.log();
    
    console.log('2. Sending POST request to:', API_URL);
    const response = await makeRequest(API_URL, cardData);
    
    console.log('\n========================================');
    console.log('✓ SUCCESS!');
    console.log('========================================\n');
    console.log('Status Code:', response.statusCode);
    console.log('\nResponse Data:');
    console.log(JSON.stringify(response.data, null, 2));
    
    console.log('\n========================================');
    console.log('Card Created Successfully!');
    console.log('========================================');
    console.log('Masked Card ID:', response.data.maskedCardId);
    console.log('Masked Card Number:', response.data.cardNumber);
    console.log('Status:', response.data.cardStatusDescription);
    
  } catch (error) {
    console.error('\n========================================');
    console.error('✗ ERROR!');
    console.error('========================================\n');
    
    if (error.statusCode) {
      console.error('Status Code:', error.statusCode);
      try {
        const errorData = JSON.parse(error.message);
        console.error('\nError Details:');
        console.error(JSON.stringify(errorData, null, 2));
        
        if (errorData.details && errorData.details.length > 0) {
          console.error('\nValidation Errors:');
          errorData.details.forEach((detail, index) => {
            console.error(`  ${index + 1}. ${detail}`);
          });
        }
      } catch (e) {
        console.error('Error Message:', error.message);
      }
    } else {
      console.error('Error:', error.message || error);
    }
    
    console.error('\n========================================');
    console.error('Troubleshooting:');
    console.error('========================================');
    console.error('1. Make sure backend server is running on http://localhost:3000');
    console.error('2. Verify the date format is YYYY-MM-DD');
    console.error('3. Check that all required fields are present');
    console.error('4. Verify the backend accepts plain JSON (not encrypted)');
    console.error('5. Check backend logs for detailed error messages');
    
    process.exit(1);
  }
}

// Run the script
main();
