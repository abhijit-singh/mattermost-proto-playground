import { useEffect, useRef, useState } from 'react';
import ChannelsApp from '../components/ChannelsApp/ChannelsApp';
import OsPasskeySheet from '../components/OsPasskeySheet/OsPasskeySheet';
import DeletePasskeyModal from '../components/ProfileSecurityModal/DeletePasskeyModal';
import PasskeysSection, {
  type PasskeysVariant,
} from '../components/ProfileSecurityModal/PasskeysSection';
import ProfileSecurityModal from '../components/ProfileSecurityModal/ProfileSecurityModal';
import ToastHost from '../components/ToastHost/ToastHost';
import { copy } from '../passkeyCopy';
import {
  COMPUTER_PASSKEY,
  DEFAULT_PASSKEYS,
  FULL_PASSKEYS,
  OLDER_PASSKEY,
  OTHER_COMPUTER_PASSKEY,
  PHONE_PASSKEY,
  type Passkey,
} from '../passkeyLoginData';
import type { SceneProps } from './types';
import styles from './Scene.module.scss';

/**
 * The list continues the setup-day story: this laptop plus the phone
 * (G5·A·4 polish 7). A third, older passkey appears only where a state needs
 * it: `aaguid-names` (provider names side by side) and `limit` (ten).
 */
const BASE: Passkey[] = DEFAULT_PASSKEYS;

function listFor(stateId: string, target: Passkey): Passkey[] {
  switch (stateId) {
    case 'empty':
      return [];
    // Adding from a computer with no passkey yet: only the phone's is
    // listed, so no row is tagged "This device" and Add stays primary.
    case 'add-waiting':
    case 'not-added':
    case 'blocked':
      return [PHONE_PASSKEY];
    // Opened from the setup modal's other-passkey notice ("Didn't add it?").
    case 'other-passkey':
      return [COMPUTER_PASSKEY, OTHER_COMPUTER_PASSKEY];
    case 'aaguid-names':
      return [...BASE, OLDER_PASSKEY];
    case 'delete-last':
      return [COMPUTER_PASSKEY];
    case 'deleted':
      return BASE.filter((p) => p.id !== target.id);
    case 'limit':
      return FULL_PASSKEYS;
    default:
      return BASE;
  }
}

/** The user-chosen name the `renamed` state shows on this laptop's row. */
const RENAMED_SAMPLE = 'Work laptop';

/** A renamed passkey shows its new name in both name variants. */
function withName(p: Passkey, names: Record<string, string>): Passkey {
  const name = names[p.id];
  return name ? { ...p, name, aaguidName: name } : p;
}

const VARIANT: Record<string, PasskeysVariant> = {
  'add-waiting': 'adding',
  limit: 'limit',
  'recent-sign-in': 'recent-sign-in',
  restriction: 'restriction',
  'restriction-24h': 'restriction-24h',
  'not-supported': 'not-supported',
  'not-added': 'not-added',
  blocked: 'blocked',
};

/**
 * Profile → Security → Passkeys over the real app shell (proto ChannelShell).
 * The account avatar in the global header reopens Profile after Close.
 */
export default function ProfileSecurityScene({
  stateId,
  onState,
  goToScene,
}: SceneProps) {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const [open, setOpen] = useState(true);
  const [target, setTarget] = useState<Passkey>(PHONE_PASSKEY);
  // After a confirmed delete, focus goes to the next row's pencil, or to the
  // list heading if there is no next row (G5·A·4 polish 7, WCAG 2.4.3). Set
  // on confirm, used when the confirm's exit finishes (its trigger is gone).
  const focusAfterDelete = useRef<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  // The delete confirm names the passkey the way its row did (aaguid variant).
  const [aaguidDelete, setAaguidDelete] = useState(false);
  // Cancel returns to the list the delete started from.
  const [deleteFrom, setDeleteFrom] = useState('list');
  // The Sign-in Method row exists only in the sign-in-method state (a server
  // that allows switching); there it opens expanded and can collapse.
  const showSignInMethod = stateId === 'sign-in-method';
  const [signInExpanded, setSignInExpanded] = useState(true);
  // Renames are local (no endpoint yet) and outlive state changes, so the
  // delete confirm names a renamed passkey by its new name.
  const [names, setNames] = useState<Record<string, string>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  // A save in the `rename` state moves to `renamed` with the typed name, not
  // the sample one.
  const keepTypedName = useRef(false);

  useEffect(() => {
    setOpen(true);
    setSignInExpanded(true);
    if (stateId === 'added') setToast(copy.addedToast);
    else if (stateId === 'deleted') setToast(copy.deletedToast);
    else if (stateId === 'renamed') setToast(copy.renamedToast);
    else setToast(null);
    if (stateId === 'rename') {
      setNames({});
      setEditingId(COMPUTER_PASSKEY.id);
    } else {
      setEditingId(null);
    }
    if (stateId === 'renamed' && !keepTypedName.current) {
      setNames({ [COMPUTER_PASSKEY.id]: RENAMED_SAMPLE });
    }
    keepTypedName.current = false;
    if (stateId === 'delete-last') setTarget(COMPUTER_PASSKEY);
    if (stateId !== 'delete-confirm' && stateId !== 'delete-last') {
      setAaguidDelete(false);
    }
  }, [stateId]);

  const passkeys = listFor(stateId, target).map((p) => withName(p, names));
  const shownTarget = withName(target, names);
  const deleteOpen = stateId === 'delete-confirm' || stateId === 'delete-last';

  return (
    <div className={styles.scene}>
      <div className={styles['scene__app']} ref={setFrame}>
        <ChannelsApp onAccountClick={() => setOpen(true)} />
        <ProfileSecurityModal
          open={open}
          onClose={() => setOpen(false)}
          container={frame}
          showSignInMethod={showSignInMethod}
          signInExpanded={showSignInMethod && signInExpanded}
          onSignInEdit={() => setSignInExpanded(true)}
          onSignInClose={() => setSignInExpanded(false)}
          passkeys={
            <PasskeysSection
              expanded={stateId !== 'collapsed' && stateId !== 'sign-in-method'}
              passkeys={passkeys}
              variant={VARIANT[stateId] ?? 'normal'}
              aaguidNames={
                stateId === 'aaguid-names' || (deleteOpen && aaguidDelete)
              }
              editingId={editingId}
              onEditingChange={setEditingId}
              onRename={(p, name) => {
                setNames((prev) => ({ ...prev, [p.id]: name }));
                setEditingId(null);
                setToast(copy.renamedToast);
                if (stateId === 'rename') {
                  keepTypedName.current = true;
                  onState('renamed');
                }
              }}
              onEdit={() => onState('list')}
              onCollapse={() => onState('collapsed')}
              onAdd={() => onState('add-waiting')}
              onDelete={(p) => {
                setTarget(p);
                setAaguidDelete(stateId === 'aaguid-names');
                setDeleteFrom(
                  stateId === 'aaguid-names' || stateId === 'other-passkey'
                    ? stateId
                    : 'list',
                );
                onState(
                  passkeys.length === 1 ? 'delete-last' : 'delete-confirm',
                );
              }}
              // Opens the /passkeys/setup page (setup-page scene). At the limit
              // it opens the page's limit state (verify-2 leftover 3). With
              // this computer's passkey listed, step 1 is Ready and step 2
              // shows the phone code; with none, it opens at start. Hidden in
              // a passkey session (PasskeysSection).
              onSetUpAnother={() =>
                goToScene(
                  'setup-page',
                  stateId === 'limit'
                    ? 'limit'
                    : passkeys.some((p) => p.id === COMPUTER_PASSKEY.id)
                      ? 'phone-code'
                      : 'start',
                )
              }
              onLogOut={() => onState('list')}
            />
          }
        />
        <DeletePasskeyModal
          open={deleteOpen}
          passkey={shownTarget}
          label={aaguidDelete ? shownTarget.aaguidName : shownTarget.name}
          isLast={stateId === 'delete-last'}
          container={frame}
          onCancel={() => onState(deleteFrom)}
          onConfirm={() => {
            const i = passkeys.findIndex((p) => p.id === target.id);
            const next = i >= 0 ? passkeys[i + 1] : undefined;
            focusAfterDelete.current = next ? next.id : 'heading';
            onState(stateId === 'delete-last' ? 'empty' : 'deleted');
          }}
          onExited={() => {
            const id = focusAfterDelete.current;
            focusAfterDelete.current = null;
            if (!id || !frame) return;
            const heading = frame.querySelector<HTMLElement>(
              '#passkeys-section-title',
            );
            const pencil =
              id === 'heading'
                ? null
                : frame.querySelector<HTMLElement>(
                    `[data-passkey-rename="${id}"]`,
                  );
            (pencil ?? heading)?.focus();
          }}
        />
        {stateId === 'add-waiting' ? (
          <OsPasskeySheet
            variant="windows-hello"
            onConfirm={() => onState('added')}
            onCancel={() => onState('not-added')}
          />
        ) : null}
        <ToastHost message={toast} onDismiss={() => setToast(null)} />
      </div>
    </div>
  );
}
