import { spawnSync } from 'node:child_process';

function run(args) {
  const result = spawnSync(process.execPath, args, {
    cwd: process.cwd(),
    shell: false,
    stdio: 'inherit',
  });

  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

run(['node_modules/typescript/bin/tsc', '-p', 'tsconfig.test.json']);
run([
  '--test',
  '.test-build/tests/demo-data.test.js',
  '.test-build/tests/demo-store.test.js',
  '.test-build/tests/pilot-workflows.test.js',
]);
