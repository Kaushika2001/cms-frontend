import React, { useEffect } from 'react';
import { CreditCard, Check, Pause, Ban, Clock, AlertTriangle, FileText, Hourglass, X } from 'lucide-react';
import { useCardStore, useRequestStore } from '@/store';
import { Loading } from '@/components/common';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
  const {
    cards,
    cardStats,
    loadingState: cardLoading,
    fetchCards,
    fetchCardStats,
  } = useCardStore();

  const {
    requests,
    requestStats,
    loadingState: requestLoading,
    fetchRequests,
    fetchRequestStats,
  } = useRequestStore();

  useEffect(() => {
    fetchCards();
    fetchCardStats();
    fetchRequests();
    fetchRequestStats();
  }, [fetchCards, fetchCardStats, fetchRequests, fetchRequestStats]);

  if (cardLoading === 'loading' || requestLoading === 'loading') {
    return <Loading message="Loading dashboard..." />;
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>

      <div className="dashboard-section">
        <div className="section-header">
          <h2>Card Statistics</h2>
          <Link to="/cards" className="btn btn-primary">
            View All Cards
          </Link>
        </div>
        <div className="stats-grid">
          <div className="stat-card stat-primary">
            <div className="stat-icon"><CreditCard size={32} /></div>
            <div className="stat-info">
              <div className="stat-label">Total Cards</div>
              <div className="stat-value">{cardStats?.total || 0}</div>
            </div>
          </div>
          <div className="stat-card stat-success">
            <div className="stat-icon"><Check size={32} /></div>
            <div className="stat-info">
              <div className="stat-label">Active Cards</div>
              <div className="stat-value">{cardStats?.active || 0}</div>
            </div>
          </div>
          <div className="stat-card stat-warning">
            <div className="stat-icon"><Pause size={32} /></div>
            <div className="stat-info">
              <div className="stat-label">Inactive Cards</div>
              <div className="stat-value">{cardStats?.inactive || 0}</div>
            </div>
          </div>
          <div className="stat-card stat-danger">
            <div className="stat-icon"><Ban size={32} /></div>
            <div className="stat-info">
              <div className="stat-label">Deactivated Cards</div>
              <div className="stat-value">{cardStats?.deactivated || 0}</div>
            </div>
          </div>
          <div className="stat-card stat-info">
            <div className="stat-icon"><Clock size={32} /></div>
            <div className="stat-info">
              <div className="stat-label">Expiring Soon</div>
              <div className="stat-value">{cardStats?.expiringSoon || 0}</div>
            </div>
          </div>
          <div className="stat-card stat-danger">
            <div className="stat-icon"><AlertTriangle size={32} /></div>
            <div className="stat-info">
              <div className="stat-label">Expired Cards</div>
              <div className="stat-value">{cardStats?.expired || 0}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <h2>Request Statistics</h2>
          <Link to="/requests" className="btn btn-primary">
            View All Requests
          </Link>
        </div>
        <div className="stats-grid">
          <div className="stat-card stat-primary">
            <div className="stat-icon"><FileText size={32} /></div>
            <div className="stat-info">
              <div className="stat-label">Total Requests</div>
              <div className="stat-value">{requestStats?.total || 0}</div>
            </div>
          </div>
          <div className="stat-card stat-warning">
            <div className="stat-icon"><Hourglass size={32} /></div>
            <div className="stat-info">
              <div className="stat-label">Pending</div>
              <div className="stat-value">{requestStats?.pending || 0}</div>
            </div>
          </div>
          <div className="stat-card stat-success">
            <div className="stat-icon"><Check size={32} /></div>
            <div className="stat-info">
              <div className="stat-label">Approved</div>
              <div className="stat-value">{requestStats?.approved || 0}</div>
            </div>
          </div>
          <div className="stat-card stat-danger">
            <div className="stat-icon"><X size={32} /></div>
            <div className="stat-info">
              <div className="stat-label">Rejected</div>
              <div className="stat-value">{requestStats?.rejected || 0}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-section">
        <h2>Recent Activity</h2>
        <div className="activity-grid">
          <div className="activity-card">
            <h3>Recent Cards</h3>
            {cards.slice(0, 5).length > 0 ? (
              <ul className="activity-list">
                {cards.slice(0, 5).map((card) => (
                  <li key={card.cardNumber}>
                    <span className="font-mono">****{card.cardNumber.slice(-4)}</span>
                    <span className="badge badge-sm badge-{card.cardStatus === 'CACT' ? 'success' : 'warning'}">
                      {card.cardStatusDescription}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="no-data-small">No cards available</p>
            )}
          </div>
          <div className="activity-card">
            <h3>Recent Requests</h3>
            {requests.slice(0, 5).length > 0 ? (
              <ul className="activity-list">
                {requests.slice(0, 5).map((request) => (
                  <li key={request.requestId}>
                    <span>#{request.requestId} - {request.requestReasonDescription}</span>
                    <span className="badge badge-sm badge-{request.requestStatusCode === 'PEND' ? 'warning' : request.requestStatusCode === 'APPR' ? 'success' : 'danger'}">
                      {request.requestStatusDescription}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="no-data-small">No requests available</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
