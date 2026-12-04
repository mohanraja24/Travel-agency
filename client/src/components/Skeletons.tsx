import React from 'react';

export const CardSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {Array.from({ length: count }).map((_, idx) => (
      <div key={idx} className="card-surface overflow-hidden animate-pulse">
        <div className="h-56 w-full bg-borderLight/70" />
        <div className="space-y-3 p-5">
          <div className="h-3 w-24 rounded bg-borderLight/80" />
          <div className="h-5 w-3/4 rounded bg-borderLight/80" />
          <div className="h-3 w-full rounded bg-borderLight/60" />
          <div className="h-3 w-2/3 rounded bg-borderLight/60" />
          <div className="flex items-center justify-between pt-3">
            <div className="h-6 w-20 rounded bg-borderLight/80" />
            <div className="h-9 w-24 rounded-lg bg-borderLight/80" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

export const DetailSkeleton: React.FC = () => (
  <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 animate-pulse">
    <div className="h-80 w-full rounded-2xl bg-borderLight/70" />
    <div className="mt-8 grid gap-8 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        <div className="h-8 w-2/3 rounded bg-borderLight/80" />
        <div className="h-4 w-full rounded bg-borderLight/60" />
        <div className="h-4 w-5/6 rounded bg-borderLight/60" />
        <div className="h-40 w-full rounded-xl bg-borderLight/60" />
      </div>
      <div className="h-72 rounded-2xl bg-borderLight/70" />
    </div>
  </div>
);

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="space-y-3 animate-pulse p-4">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="h-12 w-full rounded-lg bg-borderLight/60" />
    ))}
  </div>
);
