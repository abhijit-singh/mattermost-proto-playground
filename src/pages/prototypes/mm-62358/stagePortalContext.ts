import { createContext, useContext } from 'react';

export const StagePortalContext = createContext<HTMLElement | null>(null);

export function useStagePortalNode(): HTMLElement | null {
  return useContext(StagePortalContext);
}
