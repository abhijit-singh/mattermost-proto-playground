import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AdminConsoleFooter } from '@mattermost/compass-ui/components/admin-console-footer';
import { AdminPanel } from '@mattermost/compass-ui/components/admin-panel';
import { Button } from '@mattermost/compass-ui/components/button';
import { EmptyState } from '@mattermost/compass-ui/components/empty-state';
import { SearchInput } from '@mattermost/compass-ui/components/search-input';
import { SectionNotice } from '@mattermost/compass-ui/components/section-notice';
import { SegmentedControl } from '@mattermost/compass-ui/components/segmented-control';
import { Tag } from '@mattermost/compass-ui/components/tag';
import { TextInput } from '@mattermost/compass-ui/components/text-input';
import ActorText from '../components/AdminConsole/ActorText';
import AdminConfirmModal from '../components/AdminConsole/AdminConfirmModal';
import AdminPasskeyBar from '../components/AdminConsole/AdminPasskeyBar';
import ConsoleFrame from '../components/AdminConsole/ConsoleFrame';
import ConsoleSettingRow, {
  BoolRadios,
} from '../components/AdminConsole/ConsoleSettingRow';
import CoverageTable from '../components/AdminConsole/CoverageTable';
import ManageTokensModal from '../components/AdminConsole/ManageTokensModal';
import ToastHost from '../components/ToastHost/ToastHost';
import { adminCopy } from '../passkeyCopy.admin';
import { USER } from '../passkeyLoginData';
import {
  ACTORS,
  CHANGES_AFTER_CYCLE,
  CHANGES_HELD_OFF,
  CHANGES_ON_BY_CONSOLE,
  CHANGES_ON_BY_MMCTL,
  CHANGES_ON_BY_TOKEN,
  CHANGES_ON_UNKNOWN,
  CHANGES_SETUP,
  COVERAGE,
  COVERAGE_USERS,
  TIMES,
  TO_EMAIL,
  lengthChange,
  type Actor,
  type ChangeRow,
  type CoverageUser,
} from '../passkeyLoginData.admin';
import type { SceneProps } from './types';
import styles from './ConsolePasskeysScene.module.scss';

/**
 * S9 / S10 / S11, option A ("One Passkeys page"): System Console →
 * Authentication → Passkeys, built on mock 02 by adding to it. Round 2
 * (G5·C·1) order, from the top: the app-wide admin bar while on (HC3), one
 * page notice (the precondition, the on state, a block, or a turn-on
 * waiting for confirmation), the Coverage panel with its count (moved up,
 * item 4), mock 02's two radio settings (the login one with its state line,
 * the script off command and recent changes), the session length (HC2),
 * then the support note folded into a collapsed panel (item 4). The page
 * Save is the only way to change a setting; it asks for a confirm when
 * passkey login changes (carryover 2).
 *
 * G5·C·2 polish: while blocked, passkey login can't be saved as on (the
 * radios can't reach True), and a saved-as-on that never ran is set back to
 * off with no wind-down confirm, keeping the token's row (item 1). A session
 * length change confirms and adds a Recent changes row (item 3). Focus lands
 * on the result when the trigger is gone or disabled (item 4).
 *
 * Verify-1 leftovers (rounds/verify-1/review.md, item 1): the notify
 * confirm opens over the current state and the send keeps it (unsaved
 * edits too); a turn-off carries the real actor into the record; the email
 * action is disabled with a reason while a block is set; a session length
 * saved together with a held or blocked turn-on set back to off confirms
 * and is kept; after a login change, focus moves to the state line.
 */

type Filter = 'none' | 'has' | 'all';
type Modal = 'on' | 'off' | 'notify' | 'tokens' | 'session' | null;
/** Why passkey login can't run (Q58). */
type Block = 'http' | 'flag' | null;

interface Config {
  enroll: boolean;
  /** Requires a passkey after log in. Only meaningful while enrollment is on. */
  enforce: boolean;
  login: boolean;
  session: string;
}

interface Saved extends Config {
  actor: Actor;
  /** When the current value was set. */
  when: string;
  changes: ChangeRow[];
  /** Saved as on while blocked, then set back to off: it never ran. */
  neverRan?: boolean;
}

/** Where focus goes once a confirm has closed or a save has landed. */
type FocusTarget = 'emailed' | 'session' | 'state';

/** A held or blocked turn-on set back to off (polish 1). */
type OffTarget = 'blocked-off' | 'held-off';

/** A saved value carried into the next state (verify-1 item 1). */
interface Carried {
  state: string;
  saved: Saved;
}

/** A session length change saved on this page (polish 3). */
interface SessionRecord {
  hours: string;
  when: string;
}

const SETUP: Saved = {
  enroll: true,
  enforce: false,
  login: false,
  session: '24',
  actor: ACTORS.mmctl,
  when: TIMES.setupDay,
  changes: CHANGES_SETUP,
};

const ON_BY_CONSOLE: Saved = {
  ...SETUP,
  login: true,
  actor: ACTORS.console,
  when: TIMES.enabledOn,
  changes: CHANGES_ON_BY_CONSOLE,
};

const ON_BY_TOKEN: Saved = {
  ...ON_BY_CONSOLE,
  actor: ACTORS.token,
  changes: CHANGES_ON_BY_TOKEN,
};

const ON_BY_MMCTL: Saved = {
  ...ON_BY_CONSOLE,
  actor: ACTORS.mmctl,
  changes: CHANGES_ON_BY_MMCTL,
};

const ON_UNKNOWN: Saved = {
  ...ON_BY_CONSOLE,
  actor: ACTORS.unknown,
  changes: CHANGES_ON_UNKNOWN,
};

const OFF_AFTER_CYCLE: Saved = {
  ...SETUP,
  actor: ACTORS.console,
  when: TIMES.disabledOn,
  changes: CHANGES_AFTER_CYCLE,
};

const HELD_OFF: Saved = {
  ...SETUP,
  actor: ACTORS.console,
  when: TIMES.heldOff,
  changes: CHANGES_HELD_OFF,
  neverRan: true,
};

function savedFor(stateId: string): Saved {
  switch (stateId) {
    case 'on':
      return ON_BY_CONSOLE;
    case 'on-by-token':
    case 'token-manage':
    case 'confirm-off':
    case 'unavailable':
    case 'blocked-cleared':
    case 'confirm-session':
    case 'session-saved':
      return ON_BY_TOKEN;
    case 'held-off':
    case 'blocked-off':
      return HELD_OFF;
    case 'on-by-mmctl':
      return ON_BY_MMCTL;
    case 'actor-unknown':
      return ON_UNKNOWN;
    case 'off-after-cycle':
    case 'sessions-end-fallback':
      return OFF_AFTER_CYCLE;
    default:
      return SETUP;
  }
}

function blockFor(stateId: string): Block {
  if (stateId === 'unavailable' || stateId === 'blocked-off') return 'http';
  if (stateId === 'unavailable-flag') return 'flag';
  return null;
}

/** The session length change a state opens with (polish 3). */
function sessionRecordFor(stateId: string): SessionRecord | null {
  if (stateId === 'session-saved') {
    return { hours: '12', when: TIMES.sessionChanged };
  }
  return null;
}

function draftFor(
  stateId: string,
  saved: Saved,
  record: SessionRecord | null = null,
): Config {
  const base = {
    enroll: saved.enroll,
    enforce: saved.enforce,
    login: saved.login,
    session: record?.hours ?? saved.session,
  };
  if (stateId === 'confirm-on') return { ...base, login: true };
  if (stateId === 'confirm-off') return { ...base, login: false };
  if (stateId === 'save-error') return { ...base, session: '0' };
  if (stateId === 'confirm-session') return { ...base, session: '12' };
  return base;
}

const MODAL: Record<string, Modal> = {
  'confirm-on': 'on',
  'confirm-off': 'off',
  'notify-confirm': 'notify',
  'token-manage': 'tokens',
  'confirm-session': 'session',
};

const EXPANDED = new Set([
  'coverage-list',
  'notify-confirm',
  'notify-sent',
  'notify-all-recent',
  'coverage-empty',
  'everyone-covered',
]);

function validSession(value: string): boolean {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1;
}

function csvFor(users: CoverageUser[]): string {
  const header = [
    adminCopy.colName,
    'Username',
    adminCopy.colEmail,
    adminCopy.colPasskeys,
    adminCopy.colLatest,
    adminCopy.colLastUsed,
    adminCopy.colLastEmailed,
  ];
  const rows = users.map((u) => [
    u.displayName,
    u.username,
    u.email,
    String(u.passkeys),
    u.latestPasskey ?? '',
    u.lastUsed ?? '',
    u.lastEmailed ?? '',
  ]);
  return [header, ...rows]
    .map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(','))
    .join('\n');
}

export default function ConsolePasskeysScene({
  stateId,
  onState,
  goToScene,
}: SceneProps) {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  // Verify-1 item 1: a turn-off carries the record it came from, so the on
  // row names whoever turned it on (not the fixture's token).
  const carriedRef = useRef<Carried | null>(null);
  const [carried, setCarried] = useState<Carried | null>(null);
  const savedBase =
    carried && carried.state === stateId ? carried.saved : savedFor(stateId);
  const [sessionRecord, setSessionRecord] = useState<SessionRecord | null>(() =>
    sessionRecordFor(stateId),
  );
  // The saved value with any session length change from this page.
  const saved: Saved = sessionRecord
    ? {
        ...savedBase,
        session: sessionRecord.hours,
        changes: [
          lengthChange(Number(sessionRecord.hours), sessionRecord.when),
          ...savedBase.changes,
        ],
      }
    : savedBase;
  const [draft, setDraft] = useState<Config>(() =>
    draftFor(stateId, savedBase, sessionRecordFor(stateId)),
  );
  // What Save compares against; a save with no login change moves it.
  const [baseline, setBaseline] = useState<Config>(() =>
    draftFor('', savedBase, sessionRecordFor(stateId)),
  );
  const [modal, setModal] = useState<Modal>(MODAL[stateId] ?? null);
  const [expanded, setExpanded] = useState(EXPANDED.has(stateId));
  const [sessionError, setSessionError] = useState(stateId === 'save-error');
  const [toast, setToast] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('none');
  const [announce, setAnnounce] = useState('');
  const [errorAnnounce, setErrorAnnounce] = useState('');
  const [tokenDeleted, setTokenDeleted] = useState(false);
  // Verify-1 item 1: how many users this page emailed; the send keeps the
  // state it started from.
  const [sentCount, setSentCount] = useState<number | null>(
    stateId === 'notify-sent' ? TO_EMAIL : null,
  );
  // Verify-1 item 1: a session length saved with a held or blocked turn-on
  // set back to off; the session confirm saves both.
  const [offAfterSession, setOffAfterSession] = useState<OffTarget | null>(
    null,
  );
  const justSaved = useRef<string | null>(null);
  // A session length saved together with a login change (polish 3).
  const pendingSession = useRef<SessionRecord | null>(null);
  // Where focus goes once a confirm has closed (polish 4): the Email
  // button is disabled after a send, and Save after a session change.
  const focusAfterClose = useRef<FocusTarget | null>(null);
  // Verify-1 item 1: a direct save (no confirm) disables Save, so focus
  // moves to the state line once the new state renders.
  const focusStateOnLoad = useRef(false);
  const emailedRef = useRef<HTMLParagraphElement>(null);
  const stateRef = useRef<HTMLParagraphElement>(null);

  const block = blockFor(stateId);
  const held = stateId === 'blocked-cleared';
  const loginOn = saved.login && !block && !held;
  // Polish 1: while blocked, the login setting can't be saved as on.
  const loginLocked = !!block && !saved.login;
  const coverageEmpty = stateId === 'coverage-empty';
  const everyoneCovered = stateId === 'everyone-covered';
  const emailed = sentCount !== null;
  const allRecent = stateId === 'notify-all-recent' || emailed;
  const fallbackEnd = stateId === 'sessions-end-fallback';
  const fixedLength = stateId === 'limit-fixed';

  useEffect(() => {
    const c = carriedRef.current;
    const s = c && c.state === stateId ? c.saved : savedFor(stateId);
    if (!c || c.state !== stateId) {
      carriedRef.current = null;
      setCarried(null);
    }
    const record = pendingSession.current ?? sessionRecordFor(stateId);
    pendingSession.current = null;
    setSessionRecord(record);
    setDraft(draftFor(stateId, s, record));
    setBaseline(draftFor('', s, record));
    setModal(MODAL[stateId] ?? null);
    setExpanded(EXPANDED.has(stateId));
    setSessionError(stateId === 'save-error');
    setSentCount(stateId === 'notify-sent' ? TO_EMAIL : null);
    setOffAfterSession(null);
    setToast(stateId === 'notify-sent' ? adminCopy.notifySent(TO_EMAIL) : null);
    setQuery('');
    setFilter('none');
    setAnnounce(justSaved.current ?? '');
    justSaved.current = null;
    setErrorAnnounce('');
    setTokenDeleted(false);
    if (focusStateOnLoad.current) {
      focusStateOnLoad.current = false;
      requestAnimationFrame(() => stateRef.current?.focus());
    }
  }, [stateId]);

  const ids = {
    enroll: useId(),
    enrollHelp: useId(),
    enforce: useId(),
    enforceHelp: useId(),
    login: useId(),
    loginHelp: useId(),
    state: useId(),
    session: useId(),
    sessionHelp: useId(),
    sessionInput: useId(),
    emailReason: useId(),
  };

  const counts = coverageEmpty
    ? { active: COVERAGE.active, without: COVERAGE.active, with: 0 }
    : everyoneCovered
      ? { active: COVERAGE.active, without: 0, with: COVERAGE.active }
      : {
          active: COVERAGE.active,
          without: COVERAGE.without,
          with: COVERAGE.withPasskey,
        };
  // Inside the 7-day cool-down (Q61). After a send, that is everyone.
  const recentlyEmailed = allRecent
    ? counts.without
    : coverageEmpty
      ? 0
      : Math.min(COVERAGE.recentlyEmailed, counts.without);
  const toEmail = counts.without - recentlyEmailed;
  const hours = fixedLength ? 24 : Number(saved.session) || 24;

  const people = useMemo<CoverageUser[]>(() => {
    let list = COVERAGE_USERS;
    if (coverageEmpty) {
      list = list.map((u) => ({
        ...u,
        passkeys: 0,
        latestPasskey: null,
        lastUsed: null,
        lastEmailed: null,
      }));
    } else if (everyoneCovered) {
      list = list.map((u) =>
        u.passkeys
          ? u
          : {
              ...u,
              passkeys: 1,
              latestPasskey: 'Edge on Windows',
              lastUsed: null,
            },
      );
    }
    if (allRecent) {
      list = list.map((u) =>
        u.passkeys === 0 && !u.lastEmailed
          ? { ...u, lastEmailed: TIMES.emailedToday }
          : u,
      );
    }
    return list;
  }, [coverageEmpty, everyoneCovered, allRecent]);

  const q = query.trim().toLowerCase();
  const shown = people.filter((u) => {
    if (filter === 'none' && u.passkeys > 0) return false;
    if (filter === 'has' && u.passkeys === 0) return false;
    if (!q) return true;
    return [u.displayName, u.username, u.email].some((v) =>
      v.toLowerCase().includes(q),
    );
  });
  const filterTotal =
    filter === 'none'
      ? counts.without
      : filter === 'has'
        ? counts.with
        : counts.active;
  const total = q ? shown.length : filterTotal;

  const dirty =
    draft.enroll !== baseline.enroll ||
    draft.enforce !== baseline.enforce ||
    draft.login !== baseline.login ||
    draft.session !== baseline.session;

  const sessionChanged = draft.session !== baseline.session;

  const onSave = () => {
    if (!fixedLength && !validSession(draft.session)) {
      setSessionError(true);
      // Polish 4: focus the invalid field and announce the error.
      setErrorAnnounce('');
      requestAnimationFrame(() => {
        setErrorAnnounce(`${adminCopy.saveError} ${adminCopy.sessionError}`);
        document.getElementById(ids.sessionInput)?.focus();
      });
      return;
    }
    if (draft.login !== baseline.login) {
      // Polish 1: a turn-on saved while blocked (or held) never ran, so
      // setting it to False needs no wind-down confirm. The token's row
      // stays in Recent changes.
      if ((held || block) && !draft.login) {
        const target: OffTarget = block === 'http' ? 'blocked-off' : 'held-off';
        // Verify-1 item 1: a new session length in the same Save confirms
        // first, and both changes are kept.
        if (sessionChanged) {
          setOffAfterSession(target);
          setModal('session');
          return;
        }
        justSaved.current = adminCopy.savedOff;
        focusStateOnLoad.current = true;
        onState(target);
        return;
      }
      setModal(draft.login ? 'on' : 'off');
      return;
    }
    if (sessionChanged) {
      // Polish 3: a new session length confirms first and is recorded.
      setModal('session');
      return;
    }
    // Enrollment only: the shipped Save applies at once, with no confirm.
    setBaseline(draft);
  };

  const confirmLogin = () => {
    const on = held || draft.login;
    const when = on ? TIMES.enabledOn : TIMES.disabledOn;
    justSaved.current = on ? adminCopy.savedOn : adminCopy.savedOff;
    if (sessionChanged) {
      pendingSession.current = { hours: draft.session, when };
      justSaved.current += ` ${adminCopy.savedSession(draft.session)}`;
    }
    // Verify-1 item 1: Save is disabled once the confirm closes, so focus
    // moves to the state line.
    focusAfterClose.current = 'state';
    if (!on) {
      // Verify-1 item 1: keep the record this turn-off started from, so the
      // on row names whoever turned it on.
      carriedRef.current = {
        state: 'off-after-cycle',
        saved: {
          ...SETUP,
          enroll: draft.enroll,
          enforce: draft.enforce,
          session: saved.session,
          actor: ACTORS.console,
          when,
          changes: [
            { id: 'c-off', value: 'off', actor: ACTORS.console, when },
            ...saved.changes,
          ],
        },
      };
      setCarried(carriedRef.current);
    }
    onState(on ? 'on' : 'off-after-cycle');
  };

  const confirmSession = () => {
    if (offAfterSession) {
      // Verify-1 item 1: the length and the login change are both saved,
      // each with its own Recent changes row.
      pendingSession.current = { hours: draft.session, when: TIMES.heldOff };
      justSaved.current = `${adminCopy.savedOff} ${adminCopy.savedSession(draft.session)}`;
      focusAfterClose.current = 'state';
      onState(offAfterSession);
      return;
    }
    focusAfterClose.current = 'session';
    setSessionRecord({ hours: draft.session, when: TIMES.sessionChanged });
    setBaseline(draft);
    setModal(null);
    setAnnounce(adminCopy.savedSession(draft.session));
  };

  // After a confirm closes, focus the result when the trigger is gone or
  // disabled (polish 4).
  const focusResult = () => {
    const target = focusAfterClose.current;
    focusAfterClose.current = null;
    if (!target) return;
    requestAnimationFrame(() => {
      if (target === 'emailed') emailedRef.current?.focus();
      else if (target === 'state') stateRef.current?.focus();
      else document.getElementById(ids.sessionInput)?.focus();
    });
  };

  const downloadCsv = () => {
    const blob = new Blob([csvFor(people)], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = adminCopy.csvFileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const reviewLogin = () => {
    document
      .getElementById(ids.login)
      ?.parentElement?.querySelector<HTMLInputElement>('input:checked')
      ?.focus();
  };

  // Polish 1: only the drawn user (Emma) has an admin page in the
  // prototype, so only her name is a link; it opens her own details.
  const canOpenUser = (u: CoverageUser) => u.username === USER.username;
  const openUser = (u: CoverageUser) =>
    goToScene('admin-user', u.passkeys > 0 ? 'has-passkeys' : 'none');

  const openToken = () => setModal('tokens');

  const coverageLine = coverageEmpty
    ? adminCopy.coverageNoneYet(counts.active)
    : everyoneCovered
      ? adminCopy.coverageAll(counts.active)
      : adminCopy.coverageLine(counts.without, counts.active);

  const actor = <ActorText actor={saved.actor} onOpenToken={openToken} />;

  const stateLine = (() => {
    if (block === 'http' && saved.login) {
      return {
        tag: <Tag type="warning" label={adminCopy.blocked} />,
        text: adminCopy.blockedHttp,
      };
    }
    if (saved.neverRan) {
      return {
        tag: <Tag type="default" label={adminCopy.off} />,
        text: (
          <>
            {adminCopy.turnedOffBy} {actor} {adminCopy.onWhen(saved.when)}{' '}
            {adminCopy.heldOffLine}
            {loginLocked ? ` ${adminCopy.lockedLine}` : null}
          </>
        ),
      };
    }
    if (held) {
      return {
        tag: <Tag type="default" label={adminCopy.off} />,
        text: adminCopy.heldLine,
      };
    }
    if (saved.login) {
      return {
        tag: <Tag type="warning" label={adminCopy.on} />,
        text:
          saved.actor.kind === 'unknown' ? (
            <>
              {adminCopy.turnedOnUnknown(saved.when)}{' '}
              {adminCopy.sessionBound(hours)}
            </>
          ) : (
            <>
              {adminCopy.turnedOnBy} {actor} {adminCopy.onWhen(saved.when)}{' '}
              {adminCopy.sessionBound(hours)}
            </>
          ),
      };
    }
    // A login on → off cycle (session length rows don't count).
    if (savedBase.changes.length > 1) {
      return {
        tag: <Tag type="default" label={adminCopy.off} />,
        text: (
          <>
            {adminCopy.turnedOffBy} {actor} {adminCopy.onWhen(saved.when)}{' '}
            {fallbackEnd
              ? adminCopy.sessionsEndWithin(hours)
              : adminCopy.sessionsEndBy(TIMES.sessionsEnd)}
          </>
        ),
      };
    }
    return {
      tag: <Tag type="default" label={adminCopy.off} />,
      text: (
        <>
          {adminCopy.offSince(saved.when)} {actor}.
          {loginLocked ? ` ${adminCopy.lockedLine}` : null}
        </>
      ),
    };
  })();

  // One page notice (item 4). While on, the bar above carries the bypass
  // sentence; the notice adds the leaver sentence once (item 1).
  const pageNotice = (() => {
    if (block) {
      return (
        <SectionNotice
          data-wt-focus="console-page-notice"
          type="danger"
          title={adminCopy.unavailableTitle}
          description={
            block === 'http'
              ? adminCopy.unavailableHttp
              : adminCopy.unavailableFlag
          }
          secondaryButtonLabel={
            block === 'http' ? adminCopy.goToWebServer : undefined
          }
          onSecondaryAction={
            block === 'http'
              ? () =>
                  goToScene(
                    'site-url-warning',
                    saved.login ? 'http-blocked' : 'http-off',
                  )
              : undefined
          }
        />
      );
    }
    if (held) {
      return (
        <SectionNotice
          data-wt-focus="console-page-notice"
          type="warning"
          title={adminCopy.heldTitle}
          description={adminCopy.heldBody}
          secondaryButtonLabel={adminCopy.heldAction}
          onSecondaryAction={() => setModal('on')}
        />
      );
    }
    if (loginOn) {
      return (
        <SectionNotice
          data-wt-focus="console-page-notice"
          type="warning"
          title={adminCopy.onNoticeTitle}
          description={
            <>
              {adminCopy.loginIsOnBody} {adminCopy.leaver}
            </>
          }
        />
      );
    }
    return (
      <SectionNotice
        data-wt-focus="console-page-notice"
        type="info"
        title={adminCopy.httpsNotice}
      />
    );
  })();

  // Why the email action is disabled: passkeys aren't available on this
  // server (verify-1 item 1: a setup link wouldn't work, and a send would
  // start the cool-down), or nobody is left outside the cool-down (Q61).
  const emailReason = block
    ? adminCopy.emailUnavailable
    : counts.without > 0 && toEmail === 0
      ? adminCopy.allEmailedRecently(TIMES.emailAgain)
      : null;
  const emailBlocked = emailReason !== null;
  // The notify confirm keeps the counts it opened with while it closes, so
  // the exit doesn't flash "Email 0 users" once the send has counted them.
  const notifyTo = emailed ? (sentCount ?? 0) : toEmail;
  const notifySkipped = emailed
    ? Math.min(COVERAGE.recentlyEmailed, counts.without)
    : recentlyEmailed;

  const sendEmail = () => {
    focusAfterClose.current = 'emailed';
    if (stateId === 'notify-confirm') {
      onState('notify-sent');
      return;
    }
    // Verify-1 item 1: the send keeps the state it started from.
    setSentCount(toEmail);
    setExpanded(true);
    setToast(adminCopy.notifySent(toEmail));
    setModal(null);
  };
  const tokenStillActive = saved.actor.kind === 'token' && !tokenDeleted;

  return (
    <div className={styles['console-passkeys']}>
      <ConsoleFrame
        page="passkeys"
        path="/admin_console/authentication/passkeys"
        title={adminCopy.pageTitle}
        frameRef={setFrame}
        onBackToSite={() =>
          goToScene('admin-bar', loginOn ? 'admin' : 'admin-off')
        }
        banner={loginOn ? <AdminPasskeyBar onReview={reviewLogin} /> : null}
        walkthroughFocus="console-passkeys"
        overlay={<ToastHost message={toast} onDismiss={() => setToast(null)} />}
        footer={
          <AdminConsoleFooter
            saveLabel={adminCopy.save}
            saveDisabled={!dirty}
            onSave={onSave}
            onCancel={() => {
              setDraft(baseline);
              setSessionError(false);
            }}
            status={sessionError ? 'error' : 'none'}
            statusMessage={sessionError ? adminCopy.saveError : undefined}
          />
        }
      >
        <p className={styles['console-passkeys__live']} role="status">
          {announce}
        </p>
        <p className={styles['console-passkeys__live']} role="alert">
          {errorAnnounce}
        </p>

        {pageNotice}

        <div className={styles['console-passkeys__settings']}>
          <ConsoleSettingRow
            label={adminCopy.enrollmentLabel}
            labelId={ids.enroll}
            help={adminCopy.enrollmentHelp}
            helpId={ids.enrollHelp}
            control={
              <BoolRadios
                value={draft.enroll}
                labelledBy={ids.enroll}
                describedBy={ids.enrollHelp}
                onChange={(enroll) =>
                  setDraft((d) => ({
                    ...d,
                    enroll,
                    enforce: enroll ? d.enforce : false,
                  }))
                }
              />
            }
          />
          <ConsoleSettingRow
            label={adminCopy.enforceLabel}
            labelId={ids.enforce}
            help={adminCopy.enforceHelp}
            helpId={ids.enforceHelp}
            control={
              <BoolRadios
                value={draft.enforce}
                labelledBy={ids.enforce}
                describedBy={ids.enforceHelp}
                disabled={!draft.enroll}
                onChange={(enforce) => setDraft((d) => ({ ...d, enforce }))}
              />
            }
          />
          <ConsoleSettingRow
            label={adminCopy.loginLabel}
            labelId={ids.login}
            help={adminCopy.loginHelp}
            helpId={ids.loginHelp}
            walkthroughFocus="console-login-setting"
            control={
              <BoolRadios
                value={draft.login}
                labelledBy={ids.login}
                describedBy={`${ids.state} ${ids.loginHelp}`}
                disabled={loginLocked}
                onChange={(login) => setDraft((d) => ({ ...d, login }))}
              />
            }
          >
            <p
              className={styles['console-passkeys__state']}
              id={ids.state}
              ref={stateRef}
              tabIndex={-1}
              data-wt-focus="console-login-state"
            >
              {stateLine.tag}
              <span>{stateLine.text}</span>
            </p>
            {loginOn ? (
              <p className={styles['console-passkeys__script']}>
                {adminCopy.scriptOff}{' '}
                <code className={styles['console-passkeys__code']}>
                  {adminCopy.scriptOffCommand}
                </code>
              </p>
            ) : null}
          </ConsoleSettingRow>
          {fixedLength ? (
            <ConsoleSettingRow
              label={adminCopy.sessionFixedLabel}
              labelId={ids.session}
              help={adminCopy.sessionFixedHelp}
              helpId={ids.sessionHelp}
              control={
                <p className={styles['console-passkeys__fixed']}>
                  {adminCopy.sessionFixedValue}
                </p>
              }
            />
          ) : (
            <ConsoleSettingRow
              label={adminCopy.sessionLabel}
              labelId={ids.session}
              help={adminCopy.sessionHelp}
              helpId={ids.sessionHelp}
              control={
                <div className={styles['console-passkeys__number']}>
                  <TextInput
                    id={ids.sessionInput}
                    type="number"
                    min={1}
                    value={draft.session}
                    aria-labelledby={ids.session}
                    aria-describedby={ids.sessionHelp}
                    invalid={sessionError}
                    message={sessionError ? adminCopy.sessionError : undefined}
                    onChange={(e) => {
                      const session = e.target.value;
                      setDraft((d) => ({ ...d, session }));
                      if (sessionError && validSession(session)) {
                        setSessionError(false);
                      }
                    }}
                  />
                </div>
              }
            />
          )}
        </div>

        <AdminPanel
          title={adminCopy.coverageTitle}
          subtitle={
            emailReason ? (
              <>
                {coverageLine} <span id={ids.emailReason}>{emailReason}</span>
              </>
            ) : (
              coverageLine
            )
          }
          expandable
          expandedState={expanded ? 'expanded' : 'collapsed'}
          onExpandedStateChange={(s) => setExpanded(s === 'expanded')}
          data-wt-focus="console-coverage"
          // The actions stay in the header so they show while the list is
          // collapsed (a collapsed panel hides its footer). compass-design
          // request: AdminPanel section actions that stay visible while the
          // panel is collapsed (AdminPanelFooter hides with the body).
          headerActions={
            <div className={styles['console-passkeys__actions']}>
              {counts.without > 0 ? (
                // Option A's component map: the panel's main action is
                // secondary, below the page's one primary (Save). Disabled,
                // with the reason in the subtitle, when nobody is left to
                // email inside the cool-down (item 3, Q61), or while a block
                // is set (verify-1 item 1). Polish 4: it
                // stays focusable (Button asChild sets aria-disabled, not
                // disabled) and is described by the reason. A focusable
                // disabled Button is a compass-design request (Button:
                // focusable disabled with a described reason); asChild is
                // the stand-in until it ships.
                <Button
                  asChild
                  emphasis="secondary"
                  size="small"
                  disabled={emailBlocked}
                  aria-describedby={emailBlocked ? ids.emailReason : undefined}
                  onClick={() => {
                    if (!emailBlocked) setModal('notify');
                  }}
                >
                  <button type="button">{adminCopy.emailUsers}</button>
                </Button>
              ) : null}
              <Button emphasis="tertiary" size="small" onClick={downloadCsv}>
                {adminCopy.downloadCsv}
              </Button>
            </div>
          }
        >
          <div className={styles['console-passkeys__coverage']}>
            {emailed ? (
              <p
                className={styles['console-passkeys__emailed']}
                ref={emailedRef}
                tabIndex={-1}
              >
                {adminCopy.lastEmailed(TIMES.emailedToday, sentCount ?? 0)}
              </p>
            ) : null}
            <div className={styles['console-passkeys__filters']}>
              <SearchInput
                size="small"
                label={adminCopy.searchLabel}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onClear={() => setQuery('')}
                className={styles['console-passkeys__search']}
              />
              <SegmentedControl
                role="radiogroup"
                aria-label={adminCopy.filterLabel}
                value={filter}
                onChange={(key) => setFilter(key as Filter)}
                options={[
                  { key: 'none', label: adminCopy.filterNone },
                  { key: 'has', label: adminCopy.filterHas },
                  { key: 'all', label: adminCopy.filterAll },
                ]}
              />
            </div>
            <CoverageTable
              key={`${stateId}|${filter}|${q}`}
              users={shown}
              total={total}
              caption={adminCopy.coverageTitle}
              onOpenUser={openUser}
              canOpen={canOpenUser}
              empty={
                q ? (
                  <EmptyState
                    titleLevel={3}
                    title={adminCopy.noMatchTitle}
                    description={adminCopy.noMatchBody}
                  />
                ) : filter === 'has' ? (
                  // Polish 1: nobody has a passkey yet.
                  <EmptyState
                    titleLevel={3}
                    title={adminCopy.noneYetTitle}
                    description={adminCopy.noneYetBody}
                  />
                ) : (
                  <EmptyState
                    titleLevel={3}
                    title={adminCopy.everyoneCoveredTitle}
                    description={adminCopy.everyoneCoveredBody}
                  />
                )
              }
            />
          </div>
        </AdminPanel>

        <SectionNotice
          type="info"
          title={adminCopy.supportTitle}
          description={adminCopy.supportBody}
        />

        <AdminConfirmModal
          open={modal === 'on'}
          title={adminCopy.confirmOnTitle}
          confirmLabel={adminCopy.confirmOnAction}
          container={frame}
          onCancel={() => setModal(null)}
          onConfirm={confirmLogin}
          onExited={focusResult}
        >
          <p>{adminCopy.loginIsOnBody}</p>
          <p>
            {adminCopy.bypass} {adminCopy.leaver}
          </p>
          <p>{adminCopy.confirmOnLocked(counts.without)}</p>
          <p>
            {adminCopy.confirmOnBound(
              fixedLength ? 24 : Number(draft.session) || 24,
            )}
          </p>
        </AdminConfirmModal>

        <AdminConfirmModal
          open={modal === 'off'}
          title={adminCopy.confirmOffTitle}
          confirmLabel={adminCopy.confirmOffAction}
          container={frame}
          onCancel={() => setModal(null)}
          onConfirm={confirmLogin}
          onExited={focusResult}
        >
          <p>
            {adminCopy.confirmOffBody(
              adminCopy.confirmOffBoundBy(TIMES.sessionsEnd),
            )}
          </p>
          {saved.actor.kind === 'token' && tokenStillActive ? (
            <p>{adminCopy.confirmOffTokenActive(saved.actor.token)}</p>
          ) : null}
        </AdminConfirmModal>

        <AdminConfirmModal
          open={modal === 'session'}
          title={adminCopy.sessionConfirmTitle}
          confirmLabel={adminCopy.sessionConfirmAction}
          container={frame}
          onCancel={() => {
            setOffAfterSession(null);
            setModal(null);
          }}
          onConfirm={confirmSession}
          onExited={focusResult}
        >
          <p>{adminCopy.sessionConfirmBody(baseline.session, draft.session)}</p>
          <p>{adminCopy.sessionConfirmOpen}</p>
          {offAfterSession ? <p>{adminCopy.sessionConfirmAlsoOff}</p> : null}
        </AdminConfirmModal>

        <AdminConfirmModal
          open={modal === 'notify'}
          title={adminCopy.notifyTitle(notifyTo)}
          confirmLabel={adminCopy.sendEmail}
          container={frame}
          onCancel={() => setModal(null)}
          onConfirm={sendEmail}
          onExited={focusResult}
        >
          <p>
            {adminCopy.notifyLink}
            {notifySkipped > 0
              ? ` ${adminCopy.notifySkipped(notifySkipped)}`
              : null}
          </p>
        </AdminConfirmModal>

        <ManageTokensModal
          open={modal === 'tokens'}
          container={frame}
          deleted={tokenDeleted}
          onDelete={() => setTokenDeleted(true)}
          onClose={() => setModal(null)}
        />
      </ConsoleFrame>
    </div>
  );
}
