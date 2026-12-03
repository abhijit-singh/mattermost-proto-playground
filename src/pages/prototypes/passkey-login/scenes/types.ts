import type { ComputerPlatform, MobilePlatform } from '../passkeyLogin.scenes';

/** Props every scene receives from the orchestrator. */
export interface SceneProps {
  /** Current state id (one of the scene's `states`). */
  stateId: string;
  /** In-scene interactions advance the state; the review bar follows. */
  onState: (id: string) => void;
  /** Phone platform (scenes with an iOS / Android switch). */
  platform: MobilePlatform;
  /** Computer platform (set B web and desktop: the OS passkey dialog). */
  computer: ComputerPlatform;
  /** Jump to another scene (for example "Manage passkeys" → Profile). */
  goToScene: (sceneId: string, stateId?: string) => void;
}
