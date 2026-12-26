import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

const REQUIRED_FILES = [
  'index.html',
  'package.json',
  'LICENSE',
  'README.md',
  'src/app.js',
  'src/styles/tokens.css',
  'src/styles/layout.css',
  'src/styles/components.css',
];

const JS_DIRS = ['scripts', 'src', 'tests'];
const errors = [];

async function fileExists(targetPath) {
  try {
    const stat = await fs.stat(targetPath);
    return stat.isFile();
  } catch {
    return false;
  }
}

async function collectJsFiles(dirPath) {
  const results = [];
  let entries;
  try {
    entries = await fs.readdir(dirPath, { withFileTypes: true });
  } catch (error) {
    if (error && error.code === 'ENOENT') {
      return results;
    }
    throw error;
  }

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectJsFiles(fullPath)));
    } else if (entry.isFile() && (entry.name.endsWith('.js') || entry.name.endsWith('.mjs'))) {
      results.push(fullPath);
    }
  }
  return results;
}

async function checkRequiredFiles() {
  for (const rel of REQUIRED_FILES) {
    const full = path.join(ROOT_DIR, rel);
    if (!(await fileExists(full))) {
      errors.push(`Missing required file: ${rel}`);
    }
  }
}

async function checkPackageJson() {
  try {
    const raw = await fs.readFile(path.join(ROOT_DIR, 'package.json'), 'utf8');
    const pkg = JSON.parse(raw);
    if (pkg.type !== 'module') {
      errors.push('package.json must set "type": "module".');
    }
    if (pkg.license !== 'MIT') {
      errors.push('package.json license should be "MIT".');
    }
  } catch (error) {
    errors.push(`Invalid package.json: ${error.message}`);
  }
}

async function checkHtmlAssets() {
  const htmlPath = path.join(ROOT_DIR, 'index.html');
  if (!(await fileExists(htmlPath))) {
    return;
  }
  const html = await fs.readFile(htmlPath, 'utf8');
  const assetRegex = /(?:src|href)="(\.\/[^"#?]+|[^:"?#]+\.(?:css|js|svg|png|ico))"/g;
  for (const match of html.matchAll(assetRegex)) {
    const ref = match[1];
    if (ref.startsWith('http://') || ref.startsWith('https://') || ref.startsWith('//') || ref.startsWith('data:')) {
      continue;
    }
    const target = path.resolve(ROOT_DIR, ref);
    if (!(await fileExists(target))) {
      errors.push(`index.html references missing asset: ${ref}`);
    }
  }
}

async function checkJsFiles() {
  const files = [];
  for (const dir of JS_DIRS) {
    files.push(...(await collectJsFiles(path.join(ROOT_DIR, dir))));
  }

  const importRegex = /(?:import|export)\s+(?:[^'"]+\s+from\s+)?['"](\.[^'"]+)['"]/g;

  for (const file of files) {
    const rel = path.relative(ROOT_DIR, file);
    try {
      execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    } catch (error) {
      errors.push(`Syntax check failed for ${rel}:\n${error.stderr?.toString() ?? error.message}`);
    }

    const source = await fs.readFile(file, 'utf8');
    for (const match of source.matchAll(importRegex)) {
      const specifier = match[1];
      const resolved = path.resolve(path.dirname(file), specifier);
      if (!(await fileExists(resolved))) {
        errors.push(`${rel} imports missing module: ${specifier}`);
      }
    }

    if (rel === path.join('src', 'tools', 'uuid-tool.js') && /\bMath\.random\s*\(/.test(source)) {
      errors.push('src/tools/uuid-tool.js must use Web Crypto instead of Math.random().');
    }
  }

  return files.length;
}

await checkRequiredFiles();
await checkPackageJson();
await checkHtmlAssets();
const jsCount = await checkJsFiles();

if (errors.length > 0) {
  console.error('Check failed with the following issues:');
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(`All checks passed (${jsCount} JS files verified).`);
