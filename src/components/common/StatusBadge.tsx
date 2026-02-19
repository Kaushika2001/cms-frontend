import React from 'react';
import { getStatusColor } from '@/utils';

interface StatusBadgeProps {
  status: string;
  description?: string;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, description }) => {
  const color = getStatusColor(status);
  
  const colorClasses = {
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
    info: 'badge-info',
  };

  return (
    <span className={`badge ${colorClasses[color]}`}>
      {description || status}
    </span>
  );
};

export default StatusBadge;
