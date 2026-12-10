import { useMemo, useState, type ReactElement } from 'react';
import MenuDownIcon from '@mattermost/compass-icons/components/menu-down';
import MenuRightIcon from '@mattermost/compass-icons/components/menu-right';
import { Checkbox } from '@mattermost/compass-ui/components/checkbox';
import { Icon } from '@mattermost/compass-ui/components/icon';
import type { PermissionNode } from '../permissionsData';
import styles from '../permissions.module.scss';

type PermissionsTreeProps = {
    nodes: PermissionNode[];
    /** Rows marked perChannelOnly render only when this is true. */
    perChannel: boolean;
    onChange?: () => void;
};

function visible(nodes: PermissionNode[], perChannel: boolean): PermissionNode[] {
    return nodes
        .filter((node) => perChannel || !node.perChannelOnly)
        .map((node) =>
            node.children
                ? { ...node, children: visible(node.children, perChannel) }
                : node,
        );
}

function leaves(node: PermissionNode): PermissionNode[] {
    return node.children ? node.children.flatMap(leaves) : [node];
}

function initialChecked(nodes: PermissionNode[]) {
    const map: Record<string, boolean> = {};
    nodes.flatMap(leaves).forEach((leaf) => {
        map[leaf.id] = leaf.inherited ? true : Boolean(leaf.checked);
    });
    return map;
}

export default function PermissionsTree({
    nodes,
    perChannel,
    onChange,
}: PermissionsTreeProps) {
    const shown = useMemo(() => visible(nodes, perChannel), [nodes, perChannel]);
    const [checked, setChecked] = useState(() => initialChecked(nodes));
    const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

    const setLeaves = (node: PermissionNode, value: boolean) => {
        setChecked((current) => {
            const next = { ...current };
            leaves(node)
                .filter((leaf) => !leaf.inherited)
                .forEach((leaf) => {
                    next[leaf.id] = value;
                });
            return next;
        });
        onChange?.();
    };

    const rows: ReactElement[] = [];
    let index = 0;

    const walk = (list: PermissionNode[], depth: number) => {
        list.forEach((node) => {
            const stripe = index % 2 === 0;
            index += 1;
            if (node.children) {
                const all = leaves(node);
                const on = all.filter((leaf) => checked[leaf.id]).length;
                const isOpen = !collapsed[node.id];
                rows.push(
                    <div
                        key={node.id}
                        className={rowClass(stripe)}
                        role="row"
                    >
                        <div
                            className={styles['permissions__name']}
                            style={{ paddingLeft: indent(depth) }}
                            role="cell"
                        >
                            <button
                                type="button"
                                className={styles['permissions__caret']}
                                aria-expanded={isOpen}
                                aria-label={`${isOpen ? 'Collapse' : 'Expand'} ${node.label}`}
                                onClick={() =>
                                    setCollapsed((current) => ({
                                        ...current,
                                        [node.id]: isOpen,
                                    }))
                                }
                            >
                                <Icon
                                    size="16"
                                    glyph={isOpen ? <MenuDownIcon /> : <MenuRightIcon />}
                                />
                            </button>
                            <Checkbox
                                size="medium"
                                aria-label={node.label}
                                checked={on === all.length}
                                indeterminate={on > 0 && on < all.length}
                                onChange={() => setLeaves(node, on < all.length)}
                            />
                            <span className={styles['permissions__label']}>
                                {node.label}
                            </span>
                        </div>
                        <div className={styles['permissions__description']} role="cell">
                            {node.description}
                        </div>
                    </div>,
                );
                if (isOpen) {
                    walk(node.children, depth + 1);
                }
                return;
            }
            rows.push(
                <div
                    key={node.id}
                    className={rowClass(stripe)}
                    role="row"
                    {...(node.perChannelOnly
                        ? { 'data-wt-focus': `quarantine-permission-${node.id}` }
                        : {})}
                >
                    <div
                        className={styles['permissions__name']}
                        style={{ paddingLeft: indent(depth) }}
                        role="cell"
                    >
                        <span className={styles['permissions__caret-space']} />
                        <Checkbox
                            size="medium"
                            aria-label={node.label}
                            checked={Boolean(checked[node.id])}
                            disabled={node.inherited}
                            onChange={(event) => {
                                setChecked((current) => ({
                                    ...current,
                                    [node.id]: event.target.checked,
                                }));
                                onChange?.();
                            }}
                        />
                        <span className={styles['permissions__label']}>
                            {node.label}
                        </span>
                    </div>
                    <div className={styles['permissions__description']} role="cell">
                        {node.inherited ? (
                            <>
                                Inherited from{' '}
                                <a
                                    href="#all-members"
                                    className={styles['permissions__link']}
                                    onClick={(event) => event.preventDefault()}
                                >
                                    All Members
                                </a>
                                .
                            </>
                        ) : (
                            node.description
                        )}
                    </div>
                </div>,
            );
        });
    };

    walk(shown, 0);

    return (
        <div className={styles.permissions} role="table" aria-label="Permissions">
            <div className={styles['permissions__head']} role="row">
                <div role="columnheader">Permission</div>
                <div role="columnheader">Description</div>
            </div>
            {rows}
        </div>
    );
}

function rowClass(stripe: boolean) {
    return stripe
        ? `${styles['permissions__row']} ${styles['permissions__row--stripe']}`
        : styles['permissions__row'];
}

function indent(depth: number) {
    return `calc(var(--spacing-l) * ${depth})`;
}
