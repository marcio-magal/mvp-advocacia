/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PublicSite } from './components/PublicSite';
import { AdminPortal } from './components/admin/AdminPortal';

function getInitialRoute(): 'public' | 'admin' {
  if (typeof window !== 'undefined' && window.location.hash.startsWith('#/admin')) {
    return 'admin';
  }
  return 'public';
}

export default function App() {
  const [route, setRoute] = useState<'public' | 'admin'>(getInitialRoute);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(window.location.hash.startsWith('#/admin') ? 'admin' : 'public');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateTo = (target: 'public' | 'admin') => {
    setRoute(target);
    window.location.hash = target === 'admin' ? '#/admin' : '#/';
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <ErrorBoundary>
      {route === 'admin' ? (
        <AdminPortal onBackToSite={() => navigateTo('public')} />
      ) : (
        <PublicSite onOpenAdmin={() => navigateTo('admin')} />
      )}
    </ErrorBoundary>
  );
}
