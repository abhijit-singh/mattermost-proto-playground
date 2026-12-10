import { useCallback, useEffect, useState, type ComponentType } from 'react';
import SceneSwitcher from '@/components/navigation/SceneSwitcher/SceneSwitcher';
import { usePrototypeChrome } from '@/contexts/PrototypeChromeContext';
import { useRegisterWalkthrough, useWalkthrough } from '@/walkthrough';
import { managedCategoriesWalkthrough } from './mm62358Walkthrough';
import { SCENES, type SceneId } from './model';
import { StagePortalProvider } from './stagePortal';
import AddChannelsScene from './scenes/AddChannelsScene';
import ChannelAdminMenuScene from './scenes/ChannelAdminMenuScene';
import ChannelSettingsScene from './scenes/ChannelSettingsScene';
import CreateManagedEmptyScene from './scenes/CreateManagedEmptyScene';
import CreateManagedErrorScene from './scenes/CreateManagedErrorScene';
import CreateManagedLoadingScene from './scenes/CreateManagedLoadingScene';
import CreateManagedReadyScene from './scenes/CreateManagedReadyScene';
import MemberSidebarScene from './scenes/MemberSidebarScene';
import NewChannelScene from './scenes/NewChannelScene';
import OtherTeamAdminScene from './scenes/OtherTeamAdminScene';
import PromoteConfirmScene from './scenes/PromoteConfirmScene';
import PromoteMenuScene from './scenes/PromoteMenuScene';
import RemoveChannelsScene from './scenes/RemoveChannelsScene';
import RenameCategoryScene from './scenes/RenameCategoryScene';
import SystemAdminMenuScene from './scenes/SystemAdminMenuScene';
import TeamAdminHeaderScene from './scenes/TeamAdminHeaderScene';
import TeamAdminMenuScene from './scenes/TeamAdminMenuScene';
import styles from './Mm62358.module.scss';

const SCENE_VIEWS: Record<SceneId, ComponentType> = {
  'team-admin-menu': TeamAdminMenuScene,
  'create-managed-empty': CreateManagedEmptyScene,
  'create-managed-ready': CreateManagedReadyScene,
  'create-managed-loading': CreateManagedLoadingScene,
  'create-managed-error': CreateManagedErrorScene,
  'new-channel': NewChannelScene,
  'channel-settings': ChannelSettingsScene,
  'channel-admin-menu': ChannelAdminMenuScene,
  'promote-menu': PromoteMenuScene,
  'promote-confirm': PromoteConfirmScene,
  'system-admin-menu': SystemAdminMenuScene,
  'rename-category': RenameCategoryScene,
  'add-channels': AddChannelsScene,
  'remove-channels': RemoveChannelsScene,
  'member-sidebar': MemberSidebarScene,
  'team-admin-header': TeamAdminHeaderScene,
  'other-team-admin': OtherTeamAdminScene,
};

function isSceneId(value: string): value is SceneId {
  return SCENES.some((scene) => scene.id === value);
}

export default function ManagedCategories() {
  const { setCenterSlot } = usePrototypeChrome();
  const { active: walkthroughActive, step } = useWalkthrough();
  const [scene, setScene] = useState<SceneId>('team-admin-menu');
  const SceneView = SCENE_VIEWS[scene];
  const viewKey = walkthroughActive && step ? `${scene}:${step.id}` : scene;

  const onWalkthroughScene = useCallback((next: string) => {
    if (isSceneId(next)) setScene(next);
  }, []);

  useRegisterWalkthrough(managedCategoriesWalkthrough, {
    onScene: onWalkthroughScene,
  });

  useEffect(() => {
    if (walkthroughActive) {
      setCenterSlot(null);
      return () => setCenterSlot(null);
    }
    setCenterSlot(
      <div className={styles.switcher}>
        <SceneSwitcher
          scenes={SCENES.map((item) => ({ id: item.id, label: item.label }))}
          activeId={scene}
          onChange={(id) => {
            if (isSceneId(id)) setScene(id);
          }}
          ariaLabel="Managed category scenes"
        />
      </div>,
    );
    return () => setCenterSlot(null);
  }, [scene, setCenterSlot, walkthroughActive]);

  return (
    <StagePortalProvider>
      <div className={styles.page} data-wt-shell>
        <div className={styles.page__frame}>
          <SceneView key={viewKey} />
        </div>
      </div>
    </StagePortalProvider>
  );
}
