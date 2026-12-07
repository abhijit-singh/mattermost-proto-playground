import { useCallback, useEffect, useState } from 'react';
import SceneSwitcher from '@/components/navigation/SceneSwitcher/SceneSwitcher';
import { usePrototypeChrome } from '@/contexts/PrototypeChromeContext';
import { useRegisterWalkthrough, useWalkthrough } from '@/walkthrough';
import PlanAChannelConfigurationScene from './scenes/PlanAChannelConfigurationScene';
import PlanAEmptyScene from './scenes/PlanAEmptyScene';
import PlanAHandlingScene from './scenes/PlanAHandlingScene';
import PlanBChannelConfigurationScene from './scenes/PlanBChannelConfigurationScene';
import PlanBChannelSettingsScene from './scenes/PlanBChannelSettingsScene';
import PlanBEmptyScene from './scenes/PlanBEmptyScene';
import PlanBHandlingScene from './scenes/PlanBHandlingScene';
import ReviewCardScene from './scenes/ReviewCardScene';
import { SCENES, isSceneId, type SceneId } from './dataSpillageOptionsScenes';
import { dataSpillageOptionsWalkthrough } from './dataSpillageOptionsWalkthrough';

export default function DataSpillageChannelAdminReviewersPlansOptions() {
    const { setCenterSlot } = usePrototypeChrome();
    const { active: walkthroughActive } = useWalkthrough();
    const [scene, setScene] = useState<SceneId>('plan-a-handling');

    const onWalkthroughScene = useCallback((next: string) => {
        if (isSceneId(next)) {
            setScene(next);
        }
    }, []);

    useRegisterWalkthrough(dataSpillageOptionsWalkthrough, {
        onScene: onWalkthroughScene,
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
                onChange={(id) => {
                    if (isSceneId(id)) {
                        setScene(id);
                    }
                }}
                ariaLabel="Data Spillage plan sketches"
            />,
        );
        return () => setCenterSlot(null);
    }, [scene, setCenterSlot, walkthroughActive]);

    return renderScene(scene, setScene);
}

function renderScene(
    scene: SceneId,
    go: (next: SceneId) => void,
) {
    switch (scene) {
        case 'plan-a-handling':
            return <PlanAHandlingScene />;
        case 'plan-a-empty':
            return (
                <PlanAEmptyScene
                    onOpenConfiguration={() => go('plan-a-configuration')}
                />
            );
        case 'plan-a-configuration':
            return (
                <PlanAChannelConfigurationScene
                    onOpenHandling={() => go('plan-a-handling')}
                />
            );
        case 'plan-b-handling':
            return <PlanBHandlingScene />;
        case 'plan-b-settings':
            return <PlanBChannelSettingsScene />;
        case 'plan-b-configuration':
            return <PlanBChannelConfigurationScene />;
        case 'plan-b-empty':
            return (
                <PlanBEmptyScene
                    onOpenConfiguration={() => go('plan-b-configuration')}
                />
            );
        case 'review-card':
            return <ReviewCardScene />;
        default: {
            const unreachable: never = scene;
            return unreachable;
        }
    }
}
