// Minimal hash router: #/train, #/play, #/game/<id>, #/analysis/<source>/<id>, ...
// Hash routing needs no server configuration and survives page reloads.
import { useEffect, useState } from 'react';

function current() {
  const raw = window.location.hash.replace(/^#\/?/, '');
  const parts = raw.split('/').filter(Boolean).map(decodeURIComponent);
  return { path: '/' + parts.join('/'), parts };
}

export function navigate(path) {
  const next = '#' + (path.startsWith('/') ? path : '/' + path);
  if (window.location.hash !== next) window.location.hash = next;
}

export function useRoute() {
  const [route, setRoute] = useState(current);
  useEffect(() => {
    const on = () => {
      setRoute(current());
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
