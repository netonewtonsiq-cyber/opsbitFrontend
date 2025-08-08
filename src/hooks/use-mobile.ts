import * as React from 'react';

const MOBILE_BREAKPOINT = 768;

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`).matches;
  });

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const onChange = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches);
    };
    // Some older browsers use addListener/removeListener, but modern Safari/Chrome support addEventListener
    if (typeof mql.addEventListener === 'function') {
      mql.addEventListener('change', onChange);
      setIsMobile(mql.matches);
      return () => mql.removeEventListener('change', onChange);
    } else {
      const legacyMql = mql as MediaQueryList & {
        addListener?: (fn: (e: MediaQueryListEvent) => void) => void;
        removeListener?: (fn: (e: MediaQueryListEvent) => void) => void;
      };
      legacyMql.addListener?.(onChange);
      const cleanup = () => legacyMql.removeListener?.(onChange);
      setIsMobile(legacyMql.matches);
      return cleanup;
    }
  }, []);

  return !!isMobile;
}
