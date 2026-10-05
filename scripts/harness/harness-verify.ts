/**
 * scripts/harness/harness-verify.ts
 *
 * PUERTA DE CONTROL UNIFICADA (Master Gate) DEL ARNÉS DE IA — VYMA FRONTEND.
 * Este script es el guardrail obligatorio que cualquier agente debe ejecutar antes
 * de declarar completa cualquier tarea o solicitar Code Review / Pull Request.
 *
 * Flujo de Verificación:
 * 1. TypeCheck: Compilación TypeScript sin emitir archivos (`tsc --noEmit`)
 * 2. Auditoría Constitucional: Análisis AST de reglas de CONSTITUTION.md y UI
 * 3. Linter: ESLint enfocado en los archivos modificados
 * 4. Tests Unitarios: Ejecución rápida de tests impactados (Vitest)
 *
 * Uso:
 *   npx ts-node scripts/harness/harness-verify.ts
 *   npx ts-node scripts/harness/harness-verify.ts --all
 */

import { spawnSync } from 'child_process';
import * as path from 'path';

const ROOT_DIR = path.resolve(__dirname, '../..');
const isWin = process.platform === 'win32';
const npxCmd = isWin ? 'npx.cmd' : 'npx';

interface StepResult {
  name: string;
  success: boolean;
  durationMs: number;
}

function runStep(name: string, cmd: string, args: string[]): StepResult {
  console.log(`\n▶ [${name.toUpperCase()}] Ejecutando: ${cmd} ${args.join(' ')}`);
  const start = Date.now();

  const res = spawnSync(cmd, args, {
    cwd: ROOT_DIR,
    stdio: 'inherit',
    shell: true,
  });

  const durationMs = Date.now() - start;
  const success = res.status === 0;

  if (success) {
    console.log(
      `✔ [${name.toUpperCase()}] Completado con éxito en ${(durationMs / 1000).toFixed(2)}s`
    );
  } else {
    console.log(
      `✖ [${name.toUpperCase()}] FALLÓ (código de salida ${res.status}) en ${(durationMs / 1000).toFixed(2)}s`
    );
  }

  return { name, success, durationMs };
}

function main() {
  const isAll = process.argv.includes('--all');
  const auditArgs = ['tsx', 'scripts/harness/constitution-audit.ts'];
  if (isAll) auditArgs.push('--all');

  const lintArgs = ['tsx', 'scripts/harness/lint-changed.ts'];
  const testArgs = ['tsx', 'scripts/harness/test-changed.ts'];

  console.log('================================================================');
  console.log('  🛡️   VYMA FRONTEND AI HARNESS — VERIFICACIÓN Y CONTROL (GATE)');
  console.log('================================================================');

  const results: StepResult[] = [];

  // Paso 1: Verificación estricta de tipos
  results.push(runStep('1. Type Check', npxCmd, ['tsc', '--noEmit']));

  // Paso 2: Auditoría Constitucional AST
  results.push(runStep('2. Auditoría Constitucional', npxCmd, auditArgs));

  // Paso 3: Linter en archivos afectados
  results.push(runStep('3. Linter Afectado', npxCmd, lintArgs));

  // Paso 4: Tests unitarios de archivos afectados
  results.push(runStep('4. Tests Unitarios Afectados', npxCmd, testArgs));

  console.log('\n================================================================');
  console.log('  📊 RESUMEN FINAL DEL ARNÉS DE IA');
  console.log('================================================================');

  let allPassed = true;
  for (const r of results) {
    const statusIcon = r.success ? '✅ PASÓ' : '❌ FALLÓ';
    console.log(
      `  ${statusIcon}  |  ${r.name.padEnd(32)}  (${(r.durationMs / 1000).toFixed(2)}s)`
    );
    if (!r.success) allPassed = false;
  }

  console.log('================================================================');

  if (allPassed) {
    console.log(
      '\n🚀 [GATE APROBADO]: El código cumple con los tipos, la Constitución, el linter y los tests.'
    );
    console.log(
      '   El agente puede proceder a reportar la tarea o preparar el PR.\n'
    );
    process.exit(0);
  } else {
    console.log(
      '\n🛑 [GATE RECHAZADO]: Hay fallos que impiden declarar completada la tarea.'
    );
    console.log(
      '   Revisa los mensajes de error anteriores, corrígelos y vuelve a ejecutar:'
    );
    console.log('   npm run harness:verify\n');
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}
