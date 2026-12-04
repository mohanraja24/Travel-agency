import React from 'react';

const STATUS_MAP: Record<string, string> = {
  confirmed: 'bg-teal/15 text-teal-dark border-teal/30',
  approved: 'bg-teal/15 text-teal-dark border-teal/30',
  paid: 'bg-teal/15 text-teal-dark border-teal/30',
  captured: 'bg-teal/15 text-teal-dark border-teal/30',
  completed: 'bg-ocean/10 text-ocean border-ocean/25',
  resolved: 'bg-teal/15 text-teal-dark border-teal/30',
  pending: 'bg-sand/30 text-navy border-sand',
  new: 'bg-sand/35 text-navy border-sand',
  in_progress: 'bg-ocean/10 text-ocean border-ocean/20',
  quoted: 'bg-teal/10 text-teal-dark border-teal/25',
  partial: 'bg-sand/35 text-navy border-sand',
  unpaid: 'bg-gray-100 text-slate-text border-borderLight',
  cancelled: 'bg-red-50 text-red-700 border-red-200',
  rejected: 'bg-red-50 text-red-700 border-red-200',
  failed: 'bg-red-50 text-red-700 border-red-200',
  refunded: 'bg-gray-100 text-slate-text border-borderLight',
  closed: 'bg-gray-100 text-slate-text border-borderLight',
};

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const key = status.toLowerCase();
  const styles = STATUS_MAP[key] || 'bg-gray-100 text-navy border-borderLight';
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${styles}`}
    >
      {status.replace(/_/g, ' ')}
    </span>
  );
};
