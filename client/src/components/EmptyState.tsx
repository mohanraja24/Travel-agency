import React from 'react';
import { Compass } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ title, description, action, icon }) => (
  <div className="card-surface flex flex-col items-center justify-center px-6 py-14 text-center">
    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-ivory text-ocean">
      {icon || <Compass className="h-7 w-7" />}
    </div>
    <h3 className="text-lg font-semibold text-navy">{title}</h3>
    <p className="mt-1.5 max-w-md text-sm text-slate-text">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);
