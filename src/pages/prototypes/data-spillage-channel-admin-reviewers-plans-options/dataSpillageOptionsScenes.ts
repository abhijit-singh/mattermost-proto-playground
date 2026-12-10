export const SCENE_IDS = [
    'handling',
    'permissions',
    'channel-settings',
    'channel-configuration',
    'option-backup',
] as const;

export type SceneId = (typeof SCENE_IDS)[number];

export const SCENES: { id: SceneId; label: string }[] = [
    { id: 'handling', label: 'Data Spillage Handling' },
    { id: 'permissions', label: 'Permissions' },
    { id: 'channel-settings', label: 'Channel Settings' },
    { id: 'channel-configuration', label: 'Channel Configuration' },
    { id: 'option-backup', label: 'Option: backup reviewers' },
];

export function isSceneId(value: string): value is SceneId {
    return (SCENE_IDS as readonly string[]).includes(value);
}
