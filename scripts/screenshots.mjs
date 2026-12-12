import { spawnSync } from 'node:child_process';
const result = spawnSync('npx', ['playwright', 'test'], {
  stdio: 'inherit',
  env: { ...process.env, CAPTURE_SCREENSHOTS: '1' },
  shell: process.platform === 'win32',
});
process.exit(result.status ?? 1);
