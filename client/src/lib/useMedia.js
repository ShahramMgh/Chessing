import { useEffect, useState } from 'react';

// True while the media query matches (updates on resize / rotation).
export function useMedia(query) {
  const get = () => typeof window !== 'undefined' && window.matchMedia(query).matches;
  const [on, setOn] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const fn = () => setOn(mq.matches);
    fn();
    mq.addEventListener('change', fn);
    return () => mq.removeEventListener('change', fn);
  }, [query]);
  return on;
}

/** Phones and small tablets: the app-style game layout (below Tailwind's lg). */
export const useIsMobile = () => useMedia('(max-width: 1023px)');
