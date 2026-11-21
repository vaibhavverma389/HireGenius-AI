import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, ArrowLeft } from 'lucide-react';
import { Button } from '../components/common/Button';

export const NotFoundPage = () => {
  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4">
      <div className="text-center space-y-5 max-w-md">
        <div className="p-4 bg-primary-50 dark:bg-primary-950/60 rounded-3xl text-primary-600 inline-block">
          <Compass className="w-12 h-12 animate-pulse" />
        </div>
        <div className="space-y-2">
          <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white">404</h1>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-200">Page Not Found</h2>
          <p className="text-xs text-slate-500 leading-relaxed">
            The page you are looking for does not exist or may have been relocated.
          </p>
        </div>
        <div className="flex items-center justify-center gap-3 pt-2">
          <Link to="/">
            <Button variant="primary" size="sm" icon={Home}>
              Back to Home
            </Button>
          </Link>
          <button onClick={() => window.history.back()}>
            <Button variant="outline" size="sm" icon={ArrowLeft}>
              Previous Page
            </Button>
          </button>
        </div>
      </div>
    </div>
  );
};
