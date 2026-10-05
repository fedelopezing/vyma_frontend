/**
 * scripts/harness/lint-changed.ts
 *
 * Ejecutor enfocado de ESLint que analiza únicamente los archivos modificados
 * en Git o pasados como argumentos, optimizando drásticamente los tiempos del ciclo de desarrollo.
 *
 * Uso:
 *   npx ts-node scripts/harness/lint-changed.ts
 *   npx ts-node scripts/harness/lint-changed.ts src/app/(admin)/reservas/page.tsx
 */

import * as fs from 'fs';
import * as path from 'path';
import { execSync, spawnSync } from 'child_process';

const ROOT_DIR = path.resolve(__dirname, '../..');

function getChangedFiles(): string[] {
  const args = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));

  if (args.length > 0) {
    return args
      .map((f) => path.resolve(ROOT_DIR, f))
      .filter((f) => fs.existsSync(f) && (f.endsWith('.ts') || f.endsWith('.tsx')));
  }

  const files: string[] = [];

  try {
    const statusOutput = execSync('git status --porcelain -uall', {
      cwd: ROOT_DIR,
      encoding: 'utf-8',
    });

    for (const line of statusOutput.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const filePath = trimmed.slice(3).trim();
      if (
        filePath.startsWith('src/') &&
        (filePath.endsWith('.ts') || filePath.endsWith('.tsx')) &&
        fs.existsSync(path.join(ROOT_DIR, filePath))
      ) {
        files.push(path.join(ROOT_DIR, filePath));
      }
    }

    if (files.length === 0) {
      const diffOutput = execSync('git diff --name-only HEAD~1 HEAD', {
        cwd: ROOT_DIR,
        encoding: 'utf-8',
      });
      for (const line of diffOutput.split('\n')) {
        const trimmed = line.trim();
        if (
          trimmed.startsWith('src/') &&
          (trimmed.endsWith('.ts') || trimmed.endsWith('.tsx')) &&
          fs.existsSync(path.join(ROOT_DIR, trimmed))
        ) {
          files.push(path.join(ROOT_DIR, trimmed));
        }
      }
    }
  } catch {
    // Si no es un repo git limpio o falla git, devolver vacío
  }

  return files;
}

function main() {
  console.log('\n======================================================');
  console.log('  🔍   VYMA AI HARNESS — FAST LINTER (CHANGED FILES)');
  console.log('======================================================');

  const changed = getChangedFiles();

  if (changed.length === 0) {
    console.log('⚡ No se detectaron archivos TypeScript/TSX modificados.');
    console.log('   Saltando ejecución de linter enfocado.');
    process.exit(0);
  }

  console.log(`🎯 Analizando con ESLint (${changed.length} archivo(s)):`);
  for (const f of changed) {
    console.log(`   - ${path.relative(ROOT_DIR, f).replace(/\\/g, '/')}`);
  }

  const isWin = process.platform === 'win32';
  const npxCmd = isWin ? 'npx.cmd' : 'npx';
  const eslintArgs = [
    'eslint',
    ...changed,
  ];

  const result = spawnSync(npxCmd, eslintArgs, {
    cwd: ROOT_DIR,
    stdio: 'inherit',
    shell: true,
  });

  if (result.status !== 0) {
    console.log('\n❌ FALLO EN LINT: Se encontraron errores de estilo o reglas en los archivos modificados.');
    process.exit(result.status || 1);
  } else {
    console.log('\n✅ ESLint pasó limpiamente en todos los archivos modificados.');
    process.exit(0);
  }
}

if (require.main === module) {
  main();
}
