/**
 * @jest-environment node
 */
/*
 * The chat (the git submodule services/react-chat) has tests of its own, run in
 * its own repository with Node's test runner and its own packages. The site's
 * jest finds every `*.test.js` under this repository, so it has to skip that
 * folder: it can't run them, and the site's own checks would turn red.
 */
import path from 'path';

import { jest as config } from '../package.json';

test("the site's jest leaves the chat's own tests alone", () => {
  const root = path.resolve(__dirname, '..');
  const skipped = (file) =>
    config.testPathIgnorePatterns.some((pattern) =>
      new RegExp(pattern.replace('<rootDir>', root)).test(
        path.join(root, file),
      ),
    );
  expect(skipped('services/react-chat/test/page.test.js')).toBe(true);
  // ...and still runs the site's own.
  expect(skipped('scripts/chat-own-tests.test.js')).toBe(false);
});
