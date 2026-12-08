// Stand-in rows for the prototype. Clearance is the attribute the Mission
// rooms membership policy still names after it is deleted from Attribute
// Management.

export type AttributeType = 'text' | 'select' | 'multiselect' | 'ranked';

export type AttributeRow = {
  id: string;
  name: string;
  type: AttributeType;
  appliesTo: 'Users' | 'Channels';
  source: string;
  options: string;
  readOnly?: boolean;
};

export const CLEARANCE_ATTRIBUTE = 'Clearance';
export const AFFECTED_POLICY = 'Mission rooms';

export const ATTRIBUTE_TYPE_LABEL: Record<AttributeType, string> = {
  text: 'Text',
  select: 'Select',
  multiselect: 'Multiselect',
  ranked: 'Ranked',
};

export const ATTRIBUTES: AttributeRow[] = [
  {
    id: 'classification',
    name: 'Classification',
    type: 'ranked',
    appliesTo: 'Channels',
    source: 'Classification Markings',
    options: '6 options',
    readOnly: true,
  },
  {
    id: 'clearance',
    name: CLEARANCE_ATTRIBUTE,
    type: 'ranked',
    appliesTo: 'Users',
    source: 'Managed here',
    options: '4 options',
  },
  {
    id: 'department',
    name: 'Department',
    type: 'select',
    appliesTo: 'Users',
    source: 'Managed here',
    options: '4 options',
  },
  {
    id: 'device-type',
    name: 'Device_Type',
    type: 'multiselect',
    appliesTo: 'Users',
    source: 'Managed here',
    options: '5 options',
  },
  {
    id: 'duty-station',
    name: 'Duty station',
    type: 'text',
    appliesTo: 'Users',
    source: 'Managed here',
    options: 'Free Text',
  },
  {
    id: 'nationality',
    name: 'Nationality',
    type: 'select',
    appliesTo: 'Users',
    source: 'Managed here',
    options: '4 options',
  },
];

export function attributesForScene(includeClearance: boolean): AttributeRow[] {
  if (includeClearance) {
    return ATTRIBUTES;
  }
  return ATTRIBUTES.filter((row) => row.id !== 'clearance');
}

export type PolicyRow = {
  id: string;
  name: string;
  appliesTo: string;
  deletedAttribute?: string;
};

export const POLICIES: PolicyRow[] = [
  {
    id: 'mission-rooms',
    name: AFFECTED_POLICY,
    appliesTo: '3 channels',
    deletedAttribute: CLEARANCE_ATTRIBUTE,
  },
  { id: 'alpha', name: 'Alpha Program', appliesTo: '1 channel' },
  { id: 'beta', name: 'Beta Program', appliesTo: '1 channel' },
  { id: 'arctic', name: 'Arctic Watch Program', appliesTo: 'None' },
  { id: 'standup', name: 'Standup', appliesTo: '2 channels' },
];

export const SYNC_JOBS = [
  { id: 'job-2', status: 'Success', finished: 'Dec 08, 2026 - 02:23 PM', runTime: '0 seconds' },
  { id: 'job-1', status: 'Success', finished: 'Dec 08, 2026 - 01:23 PM', runTime: '0 seconds' },
];

export type PolicyRule = {
  id: string;
  attribute: string;
  attributeType: AttributeType;
  operator: 'is' | 'is not';
  value: string;
  // The attribute was deleted from Attribute Management. The saved rule still
  // stores its name.
  deleted?: boolean;
};

export const MISSION_ROOM_RULES: PolicyRule[] = [
  {
    id: 'rule-clearance',
    attribute: CLEARANCE_ATTRIBUTE,
    attributeType: 'ranked',
    operator: 'is',
    value: 'Top Secret',
    deleted: true,
  },
  {
    id: 'rule-department',
    attribute: 'Department',
    attributeType: 'select',
    operator: 'is',
    value: 'Operations',
  },
];

export const ASSIGNED_CHANNELS = [
  { name: 'Mission brief', team: 'Operations' },
  { name: 'Field reports', team: 'Operations' },
  { name: 'Europe desk', team: 'Intelligence' },
];
