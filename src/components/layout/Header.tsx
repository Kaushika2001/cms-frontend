import React from 'react';
import { Link } from 'react-router-dom';
import { CreditCard } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="header">
      <div className="header-content">
        <div className="header-logo">
          <h1><CreditCard size={24} style={{ display: 'inline-block', marginRight: '8px' }} /> Card Management System</h1>
        </div>
        <nav className="header-nav">
          <Link to="/" className="nav-link">
            Dashboard
          </Link>
          <Link to="/cards" className="nav-link">
            Cards
          </Link>
          <Link to="/requests" className="nav-link">
            Requests
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Header;
