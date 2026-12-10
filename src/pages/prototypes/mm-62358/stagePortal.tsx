import { useLayoutEffect, useState, type ReactNode } from 'react';
import styles from './stagePortal.module.scss';
import { StagePortalContext } from './stagePortalContext';

/** Keeps menus and modals inside the walkthrough stage so a step can ring them. */
export function StagePortalProvider({ children }: { children: ReactNode }) {
  const [node, setNode] = useState<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const stage = document.querySelector('[class*="wt__stage"]');
    if (!(stage instanceof HTMLElement)) return;
    const host = document.createElement('div');
    host.className = styles.portal;
    stage.appendChild(host);
    setNode(host);
    return () => {
      host.remove();
      setNode(null);
    };
  }, []);

  return (
    <StagePortalContext.Provider value={node}>
      {children}
    </StagePortalContext.Provider>
  );
}
