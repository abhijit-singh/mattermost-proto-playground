import { Button } from '@mattermost/compass-ui/components/button';
import { adminCopy } from '../../passkeyCopy.admin';
import type { Actor } from '../../passkeyLoginData.admin';

/**
 * Who or what changed passkey login, as inline words (Q7 actor forms).
 * A personal access token's name is a link that opens the shipped
 * "Manage Personal Access Tokens" view for its owner, where the token can
 * be deleted (G5·C·1 item 7). Compass `Button` `emphasis="link"`, as the
 * coverage list's names.
 */
export interface ActorTextProps {
  actor: Actor;
  /** Opens where the token can be revoked. */
  onOpenToken?: () => void;
}

export default function ActorText({ actor, onOpenToken }: ActorTextProps) {
  switch (actor.kind) {
    case 'console':
      return <>{adminCopy.actorConsole(actor.username)}</>;
    case 'mmctl':
      return <>{adminCopy.actorMmctl(actor.username)}</>;
    case 'unknown':
      return <>{adminCopy.actorUnknown}</>;
    case 'token':
      return (
        <>
          {adminCopy.actorTokenLead}{' '}
          {onOpenToken ? (
            <Button
              emphasis="link"
              size="small"
              onClick={onOpenToken}
              aria-haspopup="dialog"
            >
              {actor.token}
            </Button>
          ) : (
            actor.token
          )}{' '}
          {adminCopy.actorTokenOwner(actor.owner)}
        </>
      );
  }
}
