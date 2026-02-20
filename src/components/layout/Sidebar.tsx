import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, CreditCard, FileText, CheckSquare } from 'lucide-react';

const Sidebar: React.FC = () => {
  return (
    <aside className="sidebar">
      <nav className="sidebar-nav">
        <NavLink
          to="/"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          end
        >
          <span className="sidebar-icon"><LayoutDashboard size={20} /></span>
          <span className="sidebar-text">Dashboard</span>
        </NavLink>
        <NavLink
          to="/cards"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-icon"><CreditCard size={20} /></span>
          <span className="sidebar-text">Cards</span>
        </NavLink>
        <NavLink
          to="/requests"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-icon"><FileText size={20} /></span>
          <span className="sidebar-text">Card Activation</span>
        </NavLink>
        <NavLink
          to="/approvals"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-icon"><CheckSquare size={20} /></span>
          <span className="sidebar-text">Approvals</span>
        </NavLink>
      </nav>
    </aside>
  );
};

export default Sidebar;
