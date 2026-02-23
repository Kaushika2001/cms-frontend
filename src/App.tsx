import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Layout } from '@/components/layout';
import Dashboard from '@/pages/Dashboard';
import { CardList } from '@/components/cards';
import { RequestList, RequestApprovalList } from '@/components/requests';

const App: React.FC = () => {
  return (
    <Router future={{ v7_relativeSplatPath: true, v7_startTransition: true }}>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="cards" element={<CardList />} />
          <Route path="requests" element={<RequestList />} />
          <Route path="approvals" element={<RequestApprovalList />} />
        </Route>
      </Routes>
    </Router>
  );
};

export default App;
