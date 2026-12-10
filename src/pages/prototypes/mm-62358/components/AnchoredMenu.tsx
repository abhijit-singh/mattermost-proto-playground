import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import { PopoverMenu } from '@mattermost/compass-ui/components/popover-menu';
import { useWalkthrough } from '@/walkthrough';
import { useStagePortalNode } from '../stagePortalContext';
import styles from './AnchoredMenu.module.scss';

export type MenuPlacement = 'below' | 'end';

type Point = { left: number; top: number; origin: string };

type AnchoredMenuProps = {
  anchorRef: RefObject<HTMLElement | null>;
  label: string;
  onClose: () => void;
  placement?: MenuPlacement;
  /** Portal root, so a sibling menu can ignore presses on this one. */
  rootRef?: RefObject<HTMLDivElement | null>;
  /** Other open menus that should not count as an outside press. */
  ignoreRefs?: Array<RefObject<HTMLElement | null>>;
  /** Walkthrough ring target. One id on this menu, not on its rows. */
  focusId?: string;
  children: ReactNode;
};

function focusElement(element: HTMLElement | null | undefined) {
  element?.focus({
    preventScroll: true,
    focusVisible: true,
  } as FocusOptions & { focusVisible: boolean });
}

function focusTrigger(anchor: HTMLElement | null) {
  if (!anchor) return;
  const buttons = [...anchor.querySelectorAll<HTMLElement>('button')];
  const trigger =
    buttons.find((button) => button.getAttribute('aria-haspopup') === 'menu') ??
    buttons[buttons.length - 1] ??
    anchor;
  focusElement(trigger);
}

function firstMenuItem(root: HTMLElement | null): HTMLElement | null {
  if (!root) return null;
  const items = root.querySelectorAll<HTMLElement>(
    '[role="menuitem"], [role="menuitemradio"]',
  );
  for (const item of items) {
    if (item.getAttribute('aria-disabled') === 'true') continue;
    if (item instanceof HTMLButtonElement && item.disabled) continue;
    return item;
  }
  return null;
}

function spacingPx(name: string): number {
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  const value = Number.parseFloat(raw);
  return Number.isFinite(value) ? value : 0;
}

/**
 * Host for a Compass menu: portal, fixed position, outside press, and Escape.
 * PopoverMenu is the visual chrome only.
 */
export function AnchoredMenu({
  anchorRef,
  label,
  onClose,
  placement = 'below',
  rootRef: rootRefProp,
  ignoreRefs = [],
  focusId,
  children,
}: AnchoredMenuProps) {
  const innerRef = useRef<HTMLDivElement>(null);
  const rootRef = rootRefProp ?? innerRef;
  const container = useStagePortalNode();
  const { active: walkthroughActive } = useWalkthrough();
  const [open, setOpen] = useState(true);
  const [point, setPoint] = useState<Point | null>(null);

  const close = useCallback(() => setOpen(false), []);

  const place = useCallback(() => {
    const anchor = anchorRef.current;
    const el = rootRef.current;
    if (!anchor || !el || !container) return;
    const host = container.getBoundingClientRect();
    const rect = anchor.getBoundingClientRect();
    const local = {
      left: rect.left - host.left,
      right: rect.right - host.left,
      top: rect.top - host.top,
      bottom: rect.bottom - host.top,
    };
    const pad = spacingPx('--spacing-xs');
    const width = el.offsetWidth;
    const height = el.offsetHeight;
    const viewWidth = host.width;
    const viewHeight = host.height;

    let left = local.left;
    let top = local.bottom;
    let origin = 'top left';

    if (placement === 'end') {
      const overlap = spacingPx('--spacing-xs');
      left = local.right - overlap;
      top = local.top - overlap;
      origin = 'top left';
      if (left + width > viewWidth - pad) {
        left = local.left - width + overlap;
        origin = 'top right';
      }
    } else {
      left = local.right - width;
      origin = 'top right';
      if (left < pad) {
        left = local.left;
        origin = 'top left';
      }
      top = local.bottom;
      if (top + height > viewHeight - pad) {
        top = local.top - height;
        origin = origin === 'top right' ? 'bottom right' : 'bottom left';
      }
    }

    left = Math.max(pad, Math.min(left, viewWidth - width - pad));
    top = Math.max(pad, Math.min(top, viewHeight - height - pad));
    setPoint({ left, top, origin });
  }, [anchorRef, container, placement, rootRef]);

  useLayoutEffect(() => {
    place();
  }, [place]);

  const didFocus = useRef(false);
  useLayoutEffect(() => {
    if (!point || didFocus.current) return;
    const item = firstMenuItem(rootRef.current);
    if (!item) return;
    focusElement(item);
    didFocus.current = true;
  }, [point, rootRef]);

  useEffect(() => {
    const inside = (
      target: EventTarget | null,
      ref: RefObject<HTMLElement | null>,
    ) => target instanceof Node && !!ref.current?.contains(target);

    const onPointerDown = (event: PointerEvent) => {
      if (inside(event.target, rootRef)) return;
      if (inside(event.target, anchorRef)) return;
      if (ignoreRefs.some((ref) => inside(event.target, ref))) return;
      // Next, Back, and Jump sit outside the stage. Ignore them so a step
      // change does not close the menu the next step still needs.
      if (walkthroughActive && container?.parentElement) {
        const stage = container.parentElement;
        if (event.target instanceof Node && !stage.contains(event.target)) {
          return;
        }
      }
      close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      const anchor = anchorRef.current;
      close();
      focusTrigger(anchor);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', place);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', place);
    };
  }, [
    anchorRef,
    close,
    container,
    ignoreRefs,
    place,
    rootRef,
    walkthroughActive,
  ]);

  if (!container) return null;

  return createPortal(
    <div
      ref={rootRef}
      className={styles.menu}
      {...(focusId ? { 'data-wt-focus': focusId } : {})}
      style={{
        left: point?.left ?? -9999,
        top: point?.top ?? 0,
        visibility: point ? 'visible' : 'hidden',
        ['--popover-transform-origin' as string]: point?.origin ?? 'top left',
      }}
    >
      <PopoverMenu
        open={open}
        onExited={onClose}
        role="menu"
        aria-label={label}
      >
        {children}
      </PopoverMenu>
    </div>,
    container,
  );
}
