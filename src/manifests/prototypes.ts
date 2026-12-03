import type { ComponentType } from 'react';
import ExternalCallParticipants from '@/pages/prototypes/external-call-participants/ExternalCallParticipants';
import MobileHomeChannel from '@/pages/prototypes/mobile-home-channel/MobileHomeChannel';
import OutboundCalls from '@/pages/prototypes/outbound-calls/OutboundCalls';
import PasskeyLogin from '@/pages/prototypes/passkey-login/PasskeyLogin';
import VideoCalls from '@/pages/prototypes/video-calls/VideoCalls';

export type PrototypeEntry = {
  id: string;
  label: string;
  path: string;
  component: ComponentType;
};

export const PROTOTYPES: PrototypeEntry[] = [
  {
    id: 'external-call-participants',
    label: 'External Call Participants',
    path: '/prototypes/external-call-participants',
    component: ExternalCallParticipants,
  },
  {
    id: 'mobile-home-channel',
    label: 'Mobile sample',
    path: '/prototypes/mobile-home-channel',
    component: MobileHomeChannel,
  },
  {
    id: 'outbound-calls',
    label: 'Outbound Calls',
    path: '/prototypes/outbound-calls',
    component: OutboundCalls,
  },
  {
    id: 'passkey-login',
    label: 'Passkey login [AI DRAFT]',
    path: '/prototypes/passkey-login',
    component: PasskeyLogin,
  },
  {
    id: 'video-calls',
    label: 'Video Calls',
    path: '/prototypes/video-calls',
    component: VideoCalls,
  },
];

export function getPrototypeByPath(
  pathname: string,
): PrototypeEntry | undefined {
  const normalized =
    pathname.length > 1 && pathname.endsWith('/')
      ? pathname.slice(0, -1)
      : pathname;
  return PROTOTYPES.find((p) => p.path === normalized);
}
