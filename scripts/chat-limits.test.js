/**
 * @jest-environment node
 */
/*
 * The chat's container is started in three places: the sandbox deploy, the
 * production deploy, and the proxy rehearsal that runs on every pull request
 * (scripts/proxy-smoke.sh). All three must give it the same limits, or the
 * rehearsal proves something other than what the servers run.
 */
import fs from 'fs';
import path from 'path';

const LIMITS = [
  '--memory 128m',
  '--pids-limit 100',
  '--cap-drop ALL',
  '--security-opt no-new-privileges',
  '--read-only',
];

// The one `docker run` in `file` that starts the chat, as a single line:
// comment lines dropped, lines ending in a backslash joined to the next.
const chatRun = (file, name) => {
  const runs = fs
    .readFileSync(path.resolve(__dirname, '..', file), 'utf8')
    .split('\n')
    .filter((line) => !/^\s*#/.test(line))
    .join('\n')
    .replace(/\\\n\s*/g, '')
    .split('\n')
    .filter((line) => /\bdocker run\b/.test(line) && line.includes(name));
  expect(runs).toHaveLength(1);
  return runs[0];
};

test.each([
  ['.github/workflows/deploy-to-dev.yml', '--name chat '],
  ['.github/workflows/deploy-to-prod.yml', '--name chat '],
  ['scripts/proxy-smoke.sh', '--name "$CHAT" '],
])('%s starts the chat with its limits', (file, name) => {
  const run = chatRun(file, name);
  // Before the image: anything after it would be handed to the chat itself.
  const options = run.slice(0, run.indexOf('"$CHAT_IMAGE"'));
  expect(LIMITS.filter((limit) => !options.includes(`${limit} `))).toEqual([]);
});
