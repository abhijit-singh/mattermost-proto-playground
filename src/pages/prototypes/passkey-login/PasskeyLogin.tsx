import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import SceneSwitcher from '@/components/navigation/SceneSwitcher/SceneSwitcher';
import { usePrototypeChrome } from '@/contexts/PrototypeChromeContext';
import { useRegisterWalkthrough, useWalkthrough } from '@/walkthrough';
import type { WalkthroughSceneState } from '@/walkthrough';
import ReviewBar from './components/ReviewBar/ReviewBar';
import {
  SETS,
  findScene,
  isComputerPlatform,
  isMobilePlatform,
  scenesForSet,
  type Platform,
  type SetId,
} from './passkeyLogin.scenes';
import {
  passkeyLoginWalkthrough,
  readPasskeyWalkthroughState,
} from './passkeyLoginWalkthrough';
import { SCENE_COMPONENTS } from './scenes';
import styles from './PasskeyLogin.module.scss';

/**
 * Passkey login prototype, shared by three problem sets. Thin orchestrator:
 * scene in the prototype header; problem set, state and platform in the
 * review bar (sets are a design-process grouping, not product). Everything
 * lives in the URL (`?scene=&state=&platform=`) so any state can be linked
 * directly.
 *
 * Guided walkthrough: `passkeyLoginWalkthrough.ts` (one module per set). While
 * it runs, the scene switcher and the review bar are hidden: the walkthrough
 * drives scene, state and platform, and its text replaces the reviewer notes.
 */
export default function PasskeyLogin() {
  const { setCenterSlot } = usePrototypeChrome();
  const { active: walkthroughActive } = useWalkthrough();
  const [params, setParams] = useSearchParams();

  const scene =
    findScene(params.get('scene') ?? '') ?? scenesForSet('get-ready')[0];
  const set = scene.set;
  const stateId =
    scene.states.find((s) => s.id === params.get('state'))?.id ??
    scene.states[0].id;
  // The URL's platform when this scene offers it, else the scene's first
  // (iOS for phones, Windows for set B's web and desktop scenes).
  const rawPlatform = params.get('platform');
  const platform: Platform =
    scene.platforms?.find((p) => p === rawPlatform) ??
    scene.platforms?.[0] ??
    (rawPlatform === 'android' ? 'android' : 'ios');

  const update = useCallback(
    (next: { scene?: string; state?: string; platform?: Platform }) => {
      setParams(
        (prev) => {
          const p = new URLSearchParams(prev);
          if (next.scene !== undefined) {
            p.set('scene', next.scene);
            p.delete('state');
          }
          if (next.state !== undefined) p.set('state', next.state);
          if (next.platform !== undefined) p.set('platform', next.platform);
          return p;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const goToScene = useCallback(
    (sceneId: string, state?: string) => update({ scene: sceneId, state }),
    [update],
  );

  // Walkthrough steps apply scene + state + platform as one snapshot. The ref
  // keeps the handler stable, so registering it doesn't re-run the step.
  const updateRef = useRef(update);
  useEffect(() => {
    updateRef.current = update;
  }, [update]);
  const onWalkthroughScene = useCallback(
    (sceneId: string, sceneState?: WalkthroughSceneState) => {
      const target = findScene(sceneId);
      if (!target) return;
      const { state: nextState, platform: nextPlatform } =
        readPasskeyWalkthroughState(sceneState);
      updateRef.current({
        scene: sceneId,
        state: nextState,
        // A step without a platform shows the scene's first one.
        platform: nextPlatform ?? target.platforms?.[0] ?? 'ios',
      });
    },
    [],
  );
  useRegisterWalkthrough(passkeyLoginWalkthrough, {
    onScene: onWalkthroughScene,
  });

  const sceneTabs = useMemo(
    () => scenesForSet(set).map((s) => ({ id: s.id, label: s.label })),
    [set],
  );

  useEffect(() => {
    if (walkthroughActive) {
      setCenterSlot(null);
      return () => setCenterSlot(null);
    }
    setCenterSlot(
      <SceneSwitcher
        scenes={sceneTabs}
        activeId={scene.id}
        onChange={(id) => update({ scene: id })}
        ariaLabel="Scene"
      />,
    );
    return () => setCenterSlot(null);
  }, [scene.id, sceneTabs, setCenterSlot, update, walkthroughActive]);

  const Scene = SCENE_COMPONENTS[scene.id];
  const state = scene.states.find((s) => s.id === stateId);

  return (
    <div className={styles['passkey-login']}>
      {walkthroughActive ? null : (
        <ReviewBar
          leading={
            <SceneSwitcher
              scenes={SETS}
              activeId={set}
              onChange={(id) => {
                const first = scenesForSet(id as SetId)[0];
                if (first) update({ scene: first.id });
              }}
              ariaLabel="Problem set"
            />
          }
          scene={scene}
          stateId={stateId}
          onState={(id) => update({ state: id })}
          platform={platform}
          onPlatform={(p) => update({ platform: p })}
          actions={
            state?.simulate
              ? [
                  {
                    label: state.simulate.label,
                    onClick: () => update({ state: state.simulate?.to }),
                  },
                ]
              : []
          }
        />
      )}
      {Scene ? (
        <Scene
          key={`${scene.id}-${platform}`}
          stateId={stateId}
          onState={(id) => update({ state: id })}
          platform={isMobilePlatform(platform) ? platform : 'ios'}
          computer={isComputerPlatform(platform) ? platform : 'windows'}
          goToScene={goToScene}
        />
      ) : null}
    </div>
  );
}
