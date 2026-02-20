import React from 'react';
import { CreditCard } from 'lucide-react';

interface CardPreviewProps {
  cardNumber: string;
  expiryDate: string;
  cardStatus?: string;
}

const CardPreview: React.FC<CardPreviewProps> = ({ cardNumber, expiryDate, cardStatus }) => {
  // Format card number with spaces (4 digits per group)
  const formatCardNumber = (number: string) => {
    // Remove non-digits
    const digits = number.replace(/\D/g, '');
    
    // Create groups of 4 digits
    const groups = [];
    for (let i = 0; i < 16; i += 4) {
      const group = digits.slice(i, i + 4).padEnd(4, '•');
      groups.push(group);
    }
    
    return groups.join(' ');
  };

  // Format expiry date (MM/YY)
  const formatExpiryDate = (date: string) => {
    if (!date) return '••/••';
    
    // Handle both YYYY-MM and YYYY-MM-DD formats
    const dateStr = date.length === 7 ? date + '-01' : date;
    const dateObj = new Date(dateStr);
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const year = String(dateObj.getFullYear()).slice(-2);
    
    return `${month}/${year}`;
  };

  // Get card color based on status
  const getCardColor = () => {
    switch (cardStatus) {
      case 'CACT':
        return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
      case 'IACT':
        return 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)';
      case 'DACT':
        return 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)';
      default:
        return 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
    }
  };

  return (
    <div className="card-preview-container">
      <div className="card-preview" style={{ background: getCardColor() }}>
        <div className="card-preview-header">
          <div className="card-preview-logo">
            <CreditCard size={40} color="white" />
          </div>
          <div className="card-preview-chip">
            <svg width="40" height="30" viewBox="0 0 40 30" fill="none">
              <rect width="40" height="30" rx="4" fill="#FFD700" />
              <rect x="5" y="5" width="30" height="20" rx="2" fill="#FFA500" opacity="0.5" />
            </svg>
          </div>
        </div>
        
        <div className="card-preview-number">
          {formatCardNumber(cardNumber)}
        </div>
        
        <div className="card-preview-footer">
          <div className="card-preview-holder">
            <div className="card-preview-label">Card Holder</div>
            <div className="card-preview-value">CARDHOLDER NAME</div>
          </div>
          <div className="card-preview-expiry">
            <div className="card-preview-label">Expires</div>
            <div className="card-preview-value">{formatExpiryDate(expiryDate)}</div>
          </div>
        </div>
        
        <div className="card-preview-brand">
          <svg width="60" height="40" viewBox="0 0 60 40" fill="none">
            <circle cx="20" cy="20" r="15" fill="white" opacity="0.8" />
            <circle cx="40" cy="20" r="15" fill="white" opacity="0.8" />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default CardPreview;
