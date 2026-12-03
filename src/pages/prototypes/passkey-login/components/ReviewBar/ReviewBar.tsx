import type { ReactNode } from 'react';
import InformationOutlineIcon from '@mattermost/compass-icons/components/information-outline';
import { Button } from '@mattermost/compass-ui/components/button';
import { Icon } from '@mattermost/compass-ui/components/icon';
import { Select } from '@mattermost/compass-ui/components/select';
import SceneSwitcher from '@/components/navigation/SceneSwitcher/SceneSwitcher';
import {
  PLATFORMS,
  type Platform,
  type PrototypeScene,
} from '../../passkeyLogin.scenes';
import styles from './ReviewBar.module.scss';

/**
 * Playground chrome, not product UI: the state picker, platform switch,
 * reviewer notes (David questions, variants) and simulation controls. It sits
 * above the stage, outside every app, browser and device frame.
 */
export interface ReviewAction {
  label: string;
  onClick: () => void;
}

export interface ReviewBarProps {
  scene: PrototypeScene;
  stateId: string;
  onState: (id: string) => void;
  platform: Platform;
  onPlatform: (p: Platform) => void;
  actions?: ReviewAction[];
  /** Rendered first in the controls row (the problem-set picker). */
  leading?: ReactNode;
}

export default function ReviewBar({
  scene,
  stateId,
  onState,
  platform,
  onPlatform,
  actions = [],
  leading,
}: ReviewBarProps) {
  const state = scene.states.find((s) => s.id === stateId);

  return (
    <aside className={styles['review-bar']} aria-label="Reviewer controls">
      <div className={styles['review-bar__controls']}>
        {leading}
        <Select
          className={styles['review-bar__select']}
          label="State"
          size="small"
          options={scene.states.map((s) => ({ value: s.id, label: s.label }))}
          value={stateId}
          onChange={onState}
        />
        {scene.platforms ? (
          <SceneSwitcher
            scenes={PLATFORMS.filter((p) => scene.platforms?.includes(p.id))}
            activeId={platform}
            onChange={(id) => onPlatform(id as Platform)}
            ariaLabel="Platform"
          />
        ) : null}
        {actions.map((a) => (
          <Button
            key={a.label}
            emphasis="tertiary"
            size="small"
            onClick={a.onClick}
          >
            {a.label}
          </Button>
        ))}
      </div>
      <div className={styles['review-bar__notes']}>
        <Icon
          glyph={<InformationOutlineIcon />}
          size="16"
          className={styles['review-bar__icon']}
        />
        <div>
          <p className={styles['review-bar__text']}>
            <span className={styles['review-bar__label']}>Scene · </span>
            {scene.description}
          </p>
          {state?.note ? (
            <p className={styles['review-bar__text']}>
              <span className={styles['review-bar__label']}>State · </span>
              {state.note}
            </p>
          ) : null}
        </div>
      </div>
    </aside>
  );
}
