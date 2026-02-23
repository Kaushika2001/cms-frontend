# Test Card Creation API
# This script demonstrates how to test the POST /api/v1/cards endpoint

## Option 1: Using the Node.js Test Script (Recommended)
## This handles encryption automatically

Run the test script:
```bash
node test-create-card.js
```

---

## Option 2: Using cURL (Without Encryption - Backend Must Support)

If your backend accepts plain JSON (not encrypted), you can use:

```bash
curl -X POST http://localhost:3000/api/v1/cards \
  -H "Content-Type: application/json" \
  -d '{
    "cardNumber": "4532015112830366",
    "expiryDate": "2026-02-28",
    "cardStatus": "IACT",
    "creditLimit": 50000.00,
    "cashLimit": 10000.00,
    "availableCreditLimit": 50000.00,
    "availableCashLimit": 10000.00
  }'
```

---

## Option 3: Using Postman

1. **URL**: `http://localhost:3000/api/v1/cards`
2. **Method**: `POST`
3. **Headers**:
   - `Content-Type`: `application/json`
4. **Body** (raw JSON):

If backend expects encrypted payload:
```json
{
  "encryptedData": "RUN test-create-card.js TO GET THIS",
  "timestamp": "2026-02-23T10:30:00.000Z"
}
```

If backend accepts plain JSON:
```json
{
  "cardNumber": "4532015112830366",
  "expiryDate": "2026-02-28",
  "cardStatus": "IACT",
  "creditLimit": 50000.00,
  "cashLimit": 10000.00,
  "availableCreditLimit": 50000.00,
  "availableCashLimit": 10000.00
}
```

---

## Important Notes

### Date Format
The backend expects: `YYYY-MM-DD` (e.g., `2026-02-28`)
NOT: `02-2026` or `MM-YYYY`

### Encrypted Payload Structure
According to your frontend implementation, the request must be:
```json
{
  "encryptedData": "{iv_base64}.{ciphertext_base64}",
  "timestamp": "ISO_8601_datetime"
}
```

### Backend Implementation Required
Your Spring Boot backend must:

1. Accept `EncryptedPayloadDTO`:
```java
@PostMapping
public ResponseEntity<CardDTO> createCard(@Valid @RequestBody EncryptedPayloadDTO encryptedPayload)
```

2. Decrypt the payload:
```java
String decryptedJson = encryptionService.decryptTransportData(encryptedPayload.getEncryptedData());
CreateCardDTO createDTO = objectMapper.readValue(decryptedJson, CreateCardDTO.class);
```

3. Use the same encryption key:
```properties
encryption.transport.key=bPRw3dR0xfnHIn3Vr0mFS4BLjEvzDpWPW/0k2+P+72c=
```

---

## Expected Response

### Success (201 Created):
```json
{
  "maskedCardId": "CRD-M-943E49CC",
  "cardNumber": "453201******0366",
  "expiryDate": "2026-02-28",
  "cardStatus": "IACT",
  "cardStatusDescription": "Inactive",
  "creditLimit": 50000.00,
  "cashLimit": 10000.00,
  "availableCreditLimit": 50000.00,
  "availableCashLimit": 10000.00,
  "lastUpdateTime": "2026-02-23T10:30:00Z"
}
```

### Error (400 Bad Request):
```json
{
  "timestamp": "2026-02-23T10:30:00Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/api/v1/cards",
  "details": [
    "cardNumber: Card number must be 13-16 digits"
  ]
}
```

---

## Troubleshooting

### 1. Connection Refused
- Make sure backend is running on `http://localhost:3000`
- Check if port 3000 is the correct port (default Spring Boot is 8080)

### 2. 400 Bad Request - Encryption Error
- Ensure encryption key matches between frontend and backend
- Verify the encrypted payload format is correct

### 3. 400 Bad Request - Validation Error
- Check date format (must be `YYYY-MM-DD`)
- Ensure card number is 13-16 digits
- Verify all numeric fields are positive

### 4. 409 Conflict
- Card with this number already exists
- Use a different card number or delete the existing one

### 5. 500 Internal Server Error
- Check backend logs for detailed error
- Verify database is running and accessible
- Ensure encryption service is properly configured

---

## Testing Workflow

1. **Start backend server** (Spring Boot on port 3000 or 8080)
2. **Run test script**: `node test-create-card.js`
3. **Verify response** contains `maskedCardId` and masked `cardNumber`
4. **Test in frontend** to ensure it works end-to-end

---

## Backend Configuration Check

Ensure your `application.properties` has:

```properties
server.port=3000
spring.datasource.url=jdbc:postgresql://localhost:5432/card_management_db
encryption.transport.key=bPRw3dR0xfnHIn3Vr0mFS4BLjEvzDpWPW/0k2+P+72c=
encryption.storage.key=YOUR_STORAGE_KEY_HERE
```

And your backend service implements:
- `EncryptionService.decryptTransportData()`
- `CardService.createCard()`
- `CardController` POST endpoint

See `BACKEND_IMPLEMENTATION_GUIDE.md` for complete implementation details.
