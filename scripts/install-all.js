/**
 * Shell-free installer — works even when cmd.exe is blocked/missing on Windows.
 * Runs npm-cli.js directly via node.exe, no shell required.
 */
const { spawnSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const root    = path.resolve(__dirname, '..');
const nodeExe = process.execPath; // e.g. C:\Program Files\nodejs\node.exe

// npm-cli.js lives next to node.exe in a standard Node.js install
const npmCli = path.join(path.dirname(nodeExe), 'node_modules', 'npm', 'bin', 'npm-cli.js');

if (!fs.existsSync(npmCli)) {
  console.error('❌ Cannot locate npm-cli.js at:', npmCli);
  console.error('   Make sure Node.js is installed via the official installer.');
  process.exit(1);
}

function install(label, cwd) {
  console.log(`\n📦 Installing ${label} dependencies...`);
  const result = spawnSync(
    nodeExe,          // node.exe — always an EXE, always findable
    [npmCli, 'install'], // npm-cli.js — no shell, no .cmd files needed
    { cwd, stdio: 'inherit', shell: false }
  );
  if (result.error) {
    console.error(`❌ Spawn error for ${label}:`, result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error(`❌ npm install failed for ${label} (exit ${result.status})`);
    process.exit(result.status || 1);
  }
  console.log(`✅ ${label} done`);
}

install('root',     root);
install('backend',  path.join(root, 'backend'));
install('frontend', path.join(root, 'frontend'));

console.log('\n🌱 All dependencies installed!\n');
console.log('   Run: npm run dev\n');
