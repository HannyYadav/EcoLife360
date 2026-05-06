/**
 * Shell-free dev launcher — works even when cmd.exe is blocked on Windows.
 * Runs nodemon and vite directly via node.exe, no .cmd files, no shell.
 */
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const root    = path.resolve(__dirname, '..');
const nodeExe = process.execPath;

// Locate a binary's JS entry point inside node_modules
function findBin(dir, pkg, binFile) {
  const p = path.join(dir, 'node_modules', pkg, 'bin', binFile);
  if (fs.existsSync(p)) return p;
  // Some packages put it in a different location
  const p2 = path.join(dir, 'node_modules', '.bin', pkg + '.js');
  if (fs.existsSync(p2)) return p2;
  return null;
}

const nodemonBin = findBin(path.join(root, 'backend'),  'nodemon', 'nodemon.js');
const viteBin    = findBin(path.join(root, 'frontend'), 'vite',    'vite.js');

if (!nodemonBin) {
  console.error('❌ nodemon not found — run: npm run install:all');
  process.exit(1);
}
if (!viteBin) {
  console.error('❌ vite not found — run: npm run install:all');
  process.exit(1);
}

const c = {
  reset:  '\x1b[0m',
  green:  '\x1b[32m',
  blue:   '\x1b[34m',
  yellow: '\x1b[33m',
  red:    '\x1b[31m',
};

function tag(label, color) {
  return `${color}[${label}]${c.reset} `;
}

function launch(label, color, args, cwd) {
  console.log(tag(label, color) + `Starting: node ${args[0].split(path.sep).slice(-2).join('/')}`);

  const proc = spawn(
    nodeExe,   // always an EXE, no shell needed
    args,
    { cwd, stdio: ['ignore', 'pipe', 'pipe'], shell: false }
  );

  proc.stdout.on('data', d =>
    d.toString().trimEnd().split('\n').forEach(l => console.log(tag(label, color) + l))
  );
  proc.stderr.on('data', d =>
    d.toString().trimEnd().split('\n').forEach(l => console.log(tag(label, c.red) + l))
  );
  proc.on('error', err => {
    console.error(tag(label, c.red) + 'Failed to start: ' + err.message);
    process.exit(1);
  });
  proc.on('exit', code => {
    if (code && code !== 0) {
      console.error(tag(label, c.red) + `Exited with code ${code}`);
      process.exit(code);
    }
  });
  return proc;
}

console.log(`\n${c.green}╔══════════════════════════════════════════╗`);
console.log(`║   🌱  EcoLife360 Dev Server               ║`);
console.log(`╠══════════════════════════════════════════╣`);
console.log(`║   Backend  →  http://localhost:5000       ║`);
console.log(`║   Frontend →  http://localhost:5173       ║`);
console.log(`╚══════════════════════════════════════════╝${c.reset}\n`);

const backend  = launch('backend ', c.green, [nodemonBin, 'server.js'], path.join(root, 'backend'));
const frontend = launch('frontend', c.blue,  [viteBin],                 path.join(root, 'frontend'));

function shutdown() {
  console.log(`\n${c.yellow}Shutting down...${c.reset}`);
  backend.kill();
  frontend.kill();
  process.exit(0);
}
process.on('SIGINT',  shutdown);
process.on('SIGTERM', shutdown);
