/**
 * @jest-environment node
 */
/*
 * Dependabot proposes moving the chat's pin (.github/dependabot.yml). It knows
 * a submodule by its path, so if the folder moves and the name there does not,
 * the updates stop without an error. Read as text: there is no YAML parser here.
 */
import fs from 'fs';
import path from 'path';

const read = (file) =>
  fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');

test("Dependabot watches the chat's submodule, and proposes it to dev", () => {
  const entry = read('.github/dependabot.yml')
    .split(/^ {2}- package-ecosystem: /m)
    .find((text) => text.startsWith('gitsubmodule'));
  expect(entry).toMatch(/^ {4}target-branch: dev$/m);
  expect(entry).toMatch(/^ {4}allow:$/m); // ignore: would do the opposite

  const names = [...entry.matchAll(/^ +- dependency-name: (\S+)$/gm)];
  expect(names.map(([, name]) => name)).toEqual(['services/react-chat']);
  expect(read('.gitmodules')).toMatch(/^\s*path = services\/react-chat$/m);
});
