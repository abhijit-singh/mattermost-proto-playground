export const SCENE_IDS = [
    'plan-a-handling',
    'plan-a-empty',
    'plan-a-configuration',
    'plan-b-handling',
    'plan-b-settings',
    'plan-b-configuration',
    'plan-b-empty',
    'review-card',
] as const;

export type SceneId = (typeof SCENE_IDS)[number];

export const SCENES: { id: SceneId; label: string }[] = [
    { id: 'plan-a-handling', label: 'Plan A — Data Spillage Handling' },
    { id: 'plan-a-empty', label: 'Plan A — Nobody qualifies' },
    { id: 'plan-a-configuration', label: 'Plan A — Channel Configuration' },
    { id: 'plan-b-handling', label: 'Plan B — Data Spillage Handling' },
    { id: 'plan-b-settings', label: 'Plan B — Channel Settings' },
    { id: 'plan-b-configuration', label: 'Plan B — Channel Configuration' },
    { id: 'plan-b-empty', label: 'Plan B — Nobody qualifies' },
    { id: 'review-card', label: 'Review card' },
];

export function isSceneId(value: string): value is SceneId {
    return (SCENE_IDS as readonly string[]).includes(value);
}
