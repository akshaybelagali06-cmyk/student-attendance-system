import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Frown } from 'lucide-react';
import Button from '../components/ui/Button';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--bg-primary)] bg-gradient-to-tr from-slate-950 via-slate-900 to-indigo-950/20">
      <div className="text-center max-w-md">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-indigo-500/10 text-indigo-500 mb-6">
          <Frown size={40} />
        </div>
        <h1 className="text-6xl font-black bg-gradient-to-r from-indigo-500 to-purple-500 bg-clip-text text-transparent">
          404
        </h1>
        <h2 className="text-xl font-bold text-[var(--text-primary)] mt-2">Page not found</h2>
        <p className="text-sm text-[var(--text-secondary)] mt-2">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-8">
          <Link to="/">
            <Button variant="primary" icon={<Home size={16} />}>
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
