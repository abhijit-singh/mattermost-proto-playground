import type { ReactNode } from 'react';
import { ChannelHeader, ChannelShell } from '@mattermost/compass-proto';
import { USER } from '../../passkeyLoginData';
import styles from './ChannelsApp.module.scss';

/**
 * The real app shell behind Profile → Security: proto ChannelShell (global
 * header, team sidebar, channels sidebar, channel header). Non-core
 * (compass-proto); product rebuilds it with compass-ui pieces.
 */
export interface ChannelsAppProps {
  overlay?: ReactNode;
  floating?: ReactNode;
  onAccountClick?: () => void;
  className?: string;
  /** Set C: the signed-in person when it isn't set A's user (an admin). */
  user?: { avatar?: string; displayName: string };
}

export default function ChannelsApp({
  overlay,
  floating,
  onAccountClick,
  className,
  user = USER,
}: ChannelsAppProps) {
  return (
    <div
      className={[styles['channels-app'], className].filter(Boolean).join(' ')}
    >
      <ChannelShell
        teamName="Operations"
        userAvatarSrc={user.avatar}
        userAvatarAlt={user.displayName}
        channelHeader={
          <ChannelHeader
            type="channel"
            name="Town Square"
            description="Team-wide announcements."
            memberCount={48}
          />
        }
        globalHeaderProps={{ onAccountClick }}
        overlay={overlay}
        floating={floating}
        className={styles['channels-app__shell']}
      />
    </div>
  );
}
