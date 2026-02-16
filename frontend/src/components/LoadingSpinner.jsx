import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ message = 'Loading...', size = 'default' }) => {
  const sizeClasses = {
    small: 'w-5 h-5',
    default: 'w-8 h-8',
    large: 'w-12 h-12',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-primary/20 blur-xl animate-pulse-glow" />
        <Loader2
          className={`${sizeClasses[size]} text-primary animate-spin relative`}
        />
      </div>
      <p className="text-sm text-text-secondary animate-pulse-glow">{message}</p>
    </div>
  );
};

/* Skeleton loader for profile cards */
export const ProfileSkeleton = () => (
  <div className="space-y-6 animate-pulse">
    {/* Header skeleton */}
    <div className="glass rounded-2xl p-8">
      <div className="flex items-center gap-6">
        <div className="w-20 h-20 rounded-full bg-dark-700" />
        <div className="flex-1 space-y-3">
          <div className="h-7 w-48 bg-dark-700 rounded-lg" />
          <div className="h-4 w-96 bg-dark-700/60 rounded-lg" />
          <div className="h-4 w-72 bg-dark-700/40 rounded-lg" />
        </div>
      </div>
    </div>

    {/* Records skeleton */}
    <div className="glass rounded-2xl p-8">
      <div className="h-5 w-32 bg-dark-700 rounded-lg mb-6" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-14 bg-dark-700/40 rounded-xl" />
        ))}
      </div>
    </div>
  </div>
);

export default LoadingSpinner;
