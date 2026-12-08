import { useCallback, useEffect, useState } from 'react';
import SceneSwitcher from '@/components/navigation/SceneSwitcher/SceneSwitcher';
import { usePrototypeChrome } from '@/contexts/PrototypeChromeContext';
import { useRegisterWalkthrough, useWalkthrough } from '@/walkthrough';
import BackupOptionScene from './scenes/BackupOptionScene';
import ChannelConfigurationScene from './scenes/ChannelConfigurationScene';
import ChannelSettingsScene from './scenes/ChannelSettingsScene';
import HandlingScene from './scenes/HandlingScene';
import PermissionsScene from './scenes/PermissionsScene';
import {
    DEFAULT_REVIEWER_SETTINGS,
    type ReviewerSettings,
} from './dataSpillageOptionsData';
import { SCENES, isSceneId, type SceneId } from './dataSpillageOptionsScenes';
import { dataSpillageOptionsWalkthrough } from './dataSpillageOptionsWalkthrough';

/** Scenes that open with Channel Administrators checked and per-channel reviewers on. */
const PER_CHANNEL_SCENES: SceneId[] = [
    'permissions',
    'channel-settings',
    'channel-configuration',
];

export default function DataSpillageChannelAdminReviewersPlansOptions() {
    const { setCenterSlot } = usePrototypeChrome();
    const { active: walkthroughActive } = useWalkthrough();
    const [scene, setScene] = useState<SceneId>('handling');
    const [settings, setSettings] = useState<ReviewerSettings>(
        DEFAULT_REVIEWER_SETTINGS,
    );

    // Scenes that show per-channel reviewers open with the setting True.
    const goToScene = useCallback((next: string) => {
        if (!isSceneId(next)) {
            return;
        }
        if (PER_CHANNEL_SCENES.includes(next)) {
            setSettings({ channelAdmins: true, perChannel: true });
        }
        setScene(next);
    }, []);

    useRegisterWalkthrough(dataSpillageOptionsWalkthrough, {
        onScene: goToScene,
    });

    useEffect(() => {
        if (walkthroughActive) {
            setCenterSlot(null);
            return () => setCenterSlot(null);
        }
        setCenterSlot(
            <SceneSwitcher
                scenes={SCENES}
                activeId={scene}
                onChange={goToScene}
                ariaLabel="Data Spillage reviewer scenes"
            />,
        );
        return () => setCenterSlot(null);
    }, [goToScene, scene, setCenterSlot, walkthroughActive]);

    const togglePerChannel = () =>
        setSettings((current) => ({
            ...current,
            perChannel: !current.perChannel,
        }));

    // Remount scenes when saved values change elsewhere.
    const savedKey = `${settings.channelAdmins}-${settings.perChannel}`;
    const sceneKey = `${scene}-${savedKey}`;

    switch (scene) {
        case 'handling':
            return (
                <HandlingScene
                    key={savedKey}
                    saved={settings}
                    onSave={setSettings}
                />
            );
        case 'permissions':
            return (
                <PermissionsScene
                    settings={settings}
                    onTogglePerChannel={togglePerChannel}
                />
            );
        case 'channel-settings':
            return (
                <ChannelSettingsScene
                    key={sceneKey}
                    settings={settings}
                    onTogglePerChannel={togglePerChannel}
                />
            );
        case 'channel-configuration':
            return (
                <ChannelConfigurationScene
                    key={sceneKey}
                    settings={settings}
                    onTogglePerChannel={togglePerChannel}
                />
            );
        case 'option-backup':
            return (
                <BackupOptionScene
                    key={savedKey}
                    saved={settings}
                    onSave={setSettings}
                />
            );
        default: {
            const unreachable: never = scene;
            return unreachable;
        }
    }
}
