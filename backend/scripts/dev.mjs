import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import { MongoMemoryServer } from 'mongodb-memory-server';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.join(__dirname, '..');

const mongo = await MongoMemoryServer.create();
const uri = `${mongo.getUri()}taskflow`;

console.log('In-memory MongoDB started (dev only)');
console.log(`MONGODB_URI=${uri}`);

const child = spawn('node', ['--watch', 'server.js'], {
  cwd: backendRoot,
  env: { ...process.env, MONGODB_URI: uri },
  stdio: 'inherit',
});

const shutdown = async () => {
  child.kill();
  await mongo.stop();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

child.on('exit', async (code) => {
  await mongo.stop();
  process.exit(code ?? 0);
});
