import assert from 'node:assert/strict';
import { builtPacket, run, siblings, test } from './harness.mjs';

const SHIPPED = siblings({
  strings: {
    'admin.access_control.table_editor.remove_row': 'Remove row',
    'admin.access_control.policy.delete.body': 'This cannot be undone.',
  },
  layouts: ['admin-console', 'channel'],
});

function check(made) {
  return run('check.mjs', [made.slug], made.root, SHIPPED);
}

function withCopy(entry) {
  return builtPacket({ packet: { 'copy.yaml': `strings:\n${entry}` } });
}

test('a shipped string stays as shipped', () => {
  const renamed = withCopy(`  - id: admin.access_control.table_editor.remove_row
    defaultMessage: Remove rule
    shipped: true
`);
  assert.match(
    check(renamed).out,
    /String admin\.access_control\.table_editor\.remove_row is marked shipped: true and its text differs from en\.json \("Remove row"\)/,
  );

  const unexplained =
    withCopy(`  - id: admin.access_control.table_editor.remove_row
    defaultMessage: Remove rule
    manifest: M2
`);
  assert.match(
    check(unexplained).out,
    /overrides the shipped text \("Remove row"\)\. A shipped string stays as shipped unless/,
  );

  const invented = withCopy(`  - id: admin.access_control.no_such_key
    defaultMessage: Anything
    shipped: true
`);
  assert.match(check(invented).out, /en\.json has no such key/);
});

test('a shipped string may be reused, or changed with a manifest row and a reason', () => {
  const made = withCopy(`  - id: admin.access_control.table_editor.remove_row
    defaultMessage: Remove row
    shipped: true
  - id: admin.access_control.policy.delete.body
    defaultMessage: This cannot be undone. Policies that use it need updating.
    manifest: M2
    why: the source asks the editor to say the policy needs updating
`);
  const result = check(made);
  assert.equal(result.status, 0, result.out);
});

const CLAIM = (
  looked,
) => `// why no Compass fits: the console page needs a split header.
${looked}
export function SystemConsoleFrame() {
  return null;
}
`;

test('a "why no Compass fits" comment lists where it looked', () => {
  const bare = builtPacket({
    proto: { 'components/SystemConsoleFrame.tsx': CLAIM('') },
  });
  const out = check(bare).out;
  assert.match(
    out,
    /components\/SystemConsoleFrame\.tsx says "why no Compass fits" and does not list where it looked/,
  );
  assert.match(
    out,
    /warning: components\/SystemConsoleFrame\.tsx builds its own frame or shell\. compass-design has layouts for: admin-console, channel\./,
  );

  const listed = builtPacket({
    proto: {
      'components/SystemConsoleFrame.tsx': CLAIM(
        '// Looked in: ../compass-design/src/guidelines/layouts/, ../compass-design/packages/compass-proto',
      ),
    },
  });
  const result = check(listed);
  assert.equal(result.status, 0, result.out);
  assert.match(result.out, /warning: components\/SystemConsoleFrame\.tsx/);
});
