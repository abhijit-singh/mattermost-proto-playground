import { runAll } from './tests/harness.mjs';
import './tests/rendered.test.mjs';
import './tests/frame.test.mjs';
import './tests/parity.test.mjs';
import './tests/scope.test.mjs';
import './tests/claims.test.mjs';
import './tests/decided.test.mjs';
import './tests/findings.test.mjs';
import './tests/kickoff.test.mjs';
import './tests/time.test.mjs';
import './tests/shipped.test.mjs';
import './tests/sketch.test.mjs';
import './tests/merge.test.mjs';
import './tests/craft.test.mjs';
import './tests/reconcile.test.mjs';
import './tests/server.test.mjs';

const failed = await runAll();
if (failed) {
  console.error(`design:test ${failed} failed`);
  process.exit(1);
}
console.log('design:test pass');
