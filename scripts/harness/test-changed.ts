/**
 * scripts/harness/test-changed.ts
 *
 * Ejecutor rápido e inteligente de tests unitarios asociados a los archivos
 * cambiados en Git o especificados por el agente, utilizando Vitest con detección de tests relacionados.
 *
 * Uso:
 *   npx ts-node scripts/harness/test-changed.ts
 *   npx ts-node scripts/harness/test-changed.ts src/lib/utils.ts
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
  console.log('  🧪   VYMA AI HARNESS — FAST TEST RUNNER (VITEST)');
  console.log('======================================================');

  const changed = getChangedFiles();

  if (changed.length === 0) {
    console.log('⚡ No se detectaron archivos TypeScript/TSX modificados en el diff actual.');
    console.log('   Saltando ejecución de tests enfocados.');
    process.exit(0);
  }

  console.log(`🎯 Archivos modificados detectados (${changed.length}):`);
  for (const f of changed) {
    console.log(`   - ${path.relative(ROOT_DIR, f).replace(/\\/g, '/')}`);
  }

  console.log('\n🚀 Ejecutando Vitest con análisis de archivos relacionados (run mode)...');

  const isWin = process.platform === 'win32';
  const npxCmd = isWin ? 'npx.cmd' : 'npx';

  // Separar archivos que ya son specs/tests vs archivos fuente
  const explicitTestFiles = changed.filter(
    (f) => f.includes('.spec.') || f.includes('.test.')
  );
  const sourceFiles = changed.filter(
    (f) => !f.includes('.spec.') && !f.includes('.test.')
  );

  const vitestArgs = ['vitest', 'run', '--passWithNoTests'];

  if (explicitTestFiles.length > 0 && sourceFiles.length === 0) {
    vitestArgs.push(...explicitTestFiles);
  } else {
    // Vitest soporta buscar tests relacionados usando argumentos de archivo
    vitestArgs.push(...changed);
  }

  const result = spawnSync(npxCmd, vitestArgs, {
    cwd: ROOT_DIR,
    stdio: 'inherit',
    shell: true,
  });

  if (result.status !== 0) {
    console.log('\n❌ FALLO EN TESTS: Los tests relacionados con los cambios fallaron.');
    console.log('   El agente debe solucionar los fallos antes de proceder.');
    process.exit(result.status || 1);
  } else {
    console.log('\n✅ Todos los tests relacionados pasaron exitosamente.');
    process.exit(0);
  }
}

if (require.main === module) {
  main();
}
