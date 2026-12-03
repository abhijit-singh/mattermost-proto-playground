import type {
  WalkthroughDocument,
  WalkthroughSceneState,
  WalkthroughSection,
  WalkthroughStep,
} from '@/walkthrough';
import {
  isComputerPlatform,
  isMobilePlatform,
  type Platform,
} from './passkeyLogin.scenes';
import { getInWalkthrough } from './passkeyLoginWalkthrough.getIn';
import { getReadyWalkthrough } from './passkeyLoginWalkthrough.getReady';
import { runItWalkthrough } from './passkeyLoginWalkthrough.runIt';

/**
 * Guided walkthrough for the shared passkey-login prototype. [AI DRAFT]
 *
 * Each problem set owns its own content module and namespace:
 * - "Get ready" (set A): `passkeyLoginWalkthrough.getReady.ts`. Section ids
 *   start with `get-ready-`, step ids with `ready-`.
 * - "Get in" (set B): `passkeyLoginWalkthrough.getIn.ts`. Section ids start
 *   with `get-in-`, step ids with `in-`.
 * - "Run it" (set C): `passkeyLoginWalkthrough.runIt.ts`. Section ids start
 *   with `run-it-`, step ids with `run-`.
 * Do not edit another set's steps.
 *
 * Steps drive the prototype through `PasskeyWalkthroughState`: `scene` is a
 * scene id from `passkeyLogin.scenes.ts`; `sceneState.state` is one of that
 * scene's state ids. Every `focus.id` matches a `data-wt-focus` attribute in
 * the scene or its components.
 *
 * Walkthrough text is product-facing: no reviewer notes, question numbers or
 * assumption ids. Those stay in the review bar and in `design/<slug>/`.
 */

/** The `sceneState` keys this prototype reads (a snapshot per step). */
export interface PasskeyWalkthroughState extends WalkthroughSceneState {
  /** State id within the step's scene. Omit for the scene's first state. */
  state?: string;
  /**
   * Platform for scenes with a platform switch: iOS or Android on phone
   * scenes, Windows or macOS on set B's web and desktop scenes. Omit for
   * the scene's first platform.
   */
  platform?: Platform;
}

/** One problem set's slice of the walkthrough. */
export interface PasskeyWalkthroughSet {
  sections: WalkthroughSection[];
  steps: (WalkthroughStep & { sceneState?: PasskeyWalkthroughState })[];
}

/** Sets in story order. */
const SET_WALKTHROUGHS: PasskeyWalkthroughSet[] = [
  getReadyWalkthrough,
  getInWalkthrough,
  runItWalkthrough,
];

export const passkeyLoginWalkthrough: WalkthroughDocument = {
  prototypeId: 'passkey-login',
  title: 'Passkey login [AI DRAFT]',
  intent:
    '[AI DRAFT] Get people ready on setup day, get them in with a passkey, then run passkey login from the System Console.',
  sections: SET_WALKTHROUGHS.flatMap((set) => set.sections),
  steps: SET_WALKTHROUGHS.flatMap((set) => set.steps),
};

/** Read a step's `sceneState` as this prototype's keys. */
export function readPasskeyWalkthroughState(
  sceneState?: WalkthroughSceneState,
): PasskeyWalkthroughState {
  const state =
    typeof sceneState?.state === 'string' ? sceneState.state : undefined;
  const raw =
    typeof sceneState?.platform === 'string' ? sceneState.platform : null;
  const platform: Platform | undefined =
    isMobilePlatform(raw) || isComputerPlatform(raw) ? raw : undefined;
  return { state, platform };
}
