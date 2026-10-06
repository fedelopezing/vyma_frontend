/**
 * scripts/harness/constitution-audit.ts
 *
 * Auditor estático y automatizado de la Constitución de Vyma Frontend (Next.js 15 / React 19).
 * Convierte las reglas de CONSTITUTION.md y los lineamientos de interface-design
 * en verificaciones deterministas que un agente de IA puede ejecutar y auto-corregir en milisegundos.
 *
 * Uso:
 *   npx ts-node scripts/harness/constitution-audit.ts
 *   npx ts-node scripts/harness/constitution-audit.ts --all
 *   npx ts-node scripts/harness/constitution-audit.ts src/app/(admin)/reservas
 */

import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

export interface AuditViolation {
  file: string;
  line: number;
  rule: string;
  section: string;
  message: string;
  severity: 'ERROR' | 'WARNING';
}

const ROOT_DIR = path.resolve(__dirname, '../..');
const SRC_DIR = path.join(ROOT_DIR, 'src');

/**
 * Obtiene la lista de archivos a auditar.
 * Por defecto audita archivos modificados/staged en git.
 * Si se pasa '--all', audita todo src/.
 * Si se pasan rutas como argumentos, audita esas rutas o archivos.
 */
function getTargetFiles(): string[] {
  const args = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
  const checkAll = process.argv.includes('--all');

  if (args.length > 0) {
    const targets: string[] = [];
    for (const rawArg of args) {
      const resolved = path.resolve(ROOT_DIR, rawArg);
      if (!fs.existsSync(resolved)) continue;
      const stat = fs.statSync(resolved);
      if (stat.isDirectory()) {
        targets.push(...getAllSourceFiles(resolved));
      } else if (isValidSourceFile(resolved)) {
        targets.push(resolved);
      }
    }
    return targets;
  }

  if (checkAll) {
    return getAllSourceFiles(SRC_DIR);
  }

  // Por defecto: archivos modificados en Git (uncommitted + staged)
  try {
    const gitStatus = execSync('git status --porcelain -uall', {
      cwd: ROOT_DIR,
      encoding: 'utf-8',
    });
    const files: string[] = [];

    for (const line of gitStatus.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const filePath = trimmed.slice(3).trim();
      const fullPath = path.join(ROOT_DIR, filePath);
      if (
        filePath.startsWith('src/') &&
        isValidSourceFile(filePath) &&
        fs.existsSync(fullPath)
      ) {
        files.push(fullPath);
      }
    }

    if (files.length === 0) {
      try {
        const diffFiles = execSync('git diff --name-only HEAD~1 HEAD', {
          cwd: ROOT_DIR,
          encoding: 'utf-8',
        });
        for (const line of diffFiles.split('\n')) {
          const trimmed = line.trim();
          const fullPath = path.join(ROOT_DIR, trimmed);
          if (
            trimmed.startsWith('src/') &&
            isValidSourceFile(trimmed) &&
            fs.existsSync(fullPath)
          ) {
            files.push(fullPath);
          }
        }
      } catch {
        // Fallback si no hay git diff con HEAD~1
      }
    }

    return files.length > 0 ? files : getAllSourceFiles(SRC_DIR);
  } catch {
    return getAllSourceFiles(SRC_DIR);
  }
}

function isValidSourceFile(filePath: string): boolean {
  return (
    (filePath.endsWith('.ts') || filePath.endsWith('.tsx')) &&
    !filePath.endsWith('.d.ts')
  );
}

function getAllSourceFiles(dir: string): string[] {
  let results: string[] = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  for (const file of list) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat && stat.isDirectory()) {
      results = results.concat(getAllSourceFiles(filePath));
    } else if (isValidSourceFile(file)) {
      results.push(filePath);
    }
  }
  return results;
}

// --------------------------------------------------------------------------
// REGLAS CONSTITUCIONALES DE VYMA FRONTEND
// --------------------------------------------------------------------------

export function auditFile(filePath: string): AuditViolation[] {
  const violations: AuditViolation[] = [];
  const content = fs.readFileSync(filePath, 'utf-8');
  const lines = content.split('\n');
  const relativePath = path.relative(ROOT_DIR, filePath).replace(/\\/g, '/');

  const isSpec =
    filePath.endsWith('.spec.ts') ||
    filePath.endsWith('.test.ts') ||
    filePath.endsWith('.spec.tsx') ||
    filePath.endsWith('.test.tsx');
  const filename = path.basename(filePath);
  const isPage = filename === 'page.tsx';
  const isLayout = filename === 'layout.tsx';
  const isComponent =
    (relativePath.includes('/_components/') || relativePath.includes('/components/')) &&
    filename.endsWith('.tsx') &&
    !isSpec;

  // Regla 1: Naming convention PascalCase para Componentes React (Sección 4.1)
  if (isComponent) {
    const componentName = filename.replace(/\.tsx$/, '');
    // Ignoramos index.ts o archivos base de shadcn ya instalados en components/ui
    const isShadcnUI = relativePath.startsWith('src/components/ui/');
    if (!isShadcnUI && componentName !== 'index') {
      const isPascalCase = /^[A-Z][A-Za-z0-9]*$/.test(componentName);
      if (!isPascalCase) {
        violations.push({
          file: relativePath,
          line: 1,
          rule: 'ComponentPascalCase',
          section: 'Sección 4.1 (Convenciones de Nombres)',
          message: `El componente "${filename}" no usa convención PascalCase. Debe renombrarse a PascalCase (ej: MyComponent.tsx).`,
          severity: 'ERROR',
        });
      }
    }
  }

  // Regla 2: Prohibición de 'use client' en page.tsx y layout.tsx (Sección 5 RSC)
  if (isPage || isLayout) {
    for (let i = 0; i < Math.min(lines.length, 10); i++) {
      const line = lines[i].trim();
      if (line.includes("'use client'") || line.includes('"use client"')) {
        violations.push({
          file: relativePath,
          line: i + 1,
          rule: 'NoUseClientInPage',
          section: 'Sección 5 (React Server Components por defecto)',
          message: `Directiva 'use client' detectada en ${filename}. Las páginas y layouts DEBEN ser Server Components. La interactividad debe encapsularse en componentes hoja dentro de _components/.`,
          severity: 'ERROR',
        });
      }
    }
  }

  // Regla 3: Carpetas privadas en módulos de App Router (Sección 3)
  if (relativePath.startsWith('src/app/(admin)/')) {
    const segments = relativePath.split('/');
    // e.g. src/app/(admin)/reservas/components/Foo.tsx en lugar de _components
    if (segments.includes('components') || segments.includes('actions') || segments.includes('hooks')) {
      violations.push({
        file: relativePath,
        line: 1,
        rule: 'PrivateFolderConvention',
        section: 'Sección 3 (Estructura de Módulos y Convenciones en app/)',
        message: `Uso de carpetas públicas en módulo privado. Utiliza el prefijo '_' para co-localizar código interno: _components, _actions, _hooks, etc.`,
        severity: 'WARNING',
      });
    }
  }

  // Recorrido línea por línea
  for (let i = 0; i < lines.length; i++) {
    const lineNum = i + 1;
    const line = lines[i];

    // Regla 4: Zero Any Policy (Sección 4.2)
    if (!isSpec) {
      const strippedComment = line.replace(/\/\/.*$/, '').replace(/\/\*.*?\*\//, '');
      const anyMatch = strippedComment.match(/(:\s*any\b|\bas\s+any\b|<any>)/);
      if (anyMatch) {
        violations.push({
          file: relativePath,
          line: lineNum,
          rule: 'ZeroAnyPolicy',
          section: 'Sección 4.2 (Tipado y TypeScript)',
          message: `Uso detectado de 'any' ("${anyMatch[0].trim()}"). Todo tipo debe ser fuertemente tipado o usar unknown + type narrowing.`,
          severity: 'ERROR',
        });
      }
    }

    // Regla 5: No usar etiqueta nativa <img> en TSX (Sección 9)
    if (filePath.endsWith('.tsx') && !isSpec) {
      const strippedComment = line.replace(/\/\/.*$/, '');
      if (/<img\s+[^>]*src=/.test(strippedComment) || /<img\s*\/>/.test(strippedComment)) {
        violations.push({
          file: relativePath,
          line: lineNum,
          rule: 'NoNativeImg',
          section: 'Sección 9 (Lineamientos de Estilo e Interfaz - Imágenes)',
          message: `Etiqueta nativa <img> detectada. Utiliza siempre el componente <Image> de 'next/image' para prevenir layout shifts y optimizar assets.`,
          severity: 'WARNING',
        });
      }
    }

    // Regla 6: No dejar console.log en código de producción (Sección 8 / 9)
    if (!isSpec) {
      const strippedComment = line.replace(/\/\/.*$/, '');
      if (/\bconsole\.log\s*\(/.test(strippedComment)) {
        violations.push({
          file: relativePath,
          line: lineNum,
          rule: 'NoConsoleLog',
          section: 'Sección 8 y 9 (Higiene de código y feedback visual)',
          message: `Llamada a console.log detectada. Emplea notificaciones toast con react-toastify para retroalimentación al usuario o elimina logs de depuración.`,
          severity: 'WARNING',
        });
      }
    }

    // Regla 7: NoArbitraryTailwindValues (Valores ad-hoc como bg-[#...] o w-[320px])
    if (filePath.endsWith('.tsx') && !isSpec) {
      const strippedComment = line.replace(/\/\/.*$/, '');
      const arbitraryMatch = strippedComment.match(
        /\b(?:bg|text|border|p|px|py|m|mx|my|w|h|gap)-\[#[0-9a-fA-F]{3,8}\]|\b(?:w|h|p|m|gap)-\[\d+px\]/
      );
      if (arbitraryMatch) {
        violations.push({
          file: relativePath,
          line: lineNum,
          rule: 'NoArbitraryTailwindValues',
          section: 'Sección 9 y Skill interface-design (Uso de tokens semánticos)',
          message: `Valor arbitrario de Tailwind detectado ("${arbitraryMatch[0]}"). Favorece tokens semánticos (bg-primary, text-muted-foreground) o la escala nativa de Tailwind.`,
          severity: 'WARNING',
        });
      }
    }
  }

  // Regla 8: Zod Schemas deben terminar en 'Schema' (Sección 4.2)
  if (
    (relativePath.includes('/_types/') || relativePath.includes('/types/')) &&
    !isSpec
  ) {
    const zodMatches = content.matchAll(
      /export\s+const\s+([a-zA-Z0-9_]+)\s*=\s*z\.object\(/g
    );
    for (const match of zodMatches) {
      const varName = match[1];
      if (!varName.endsWith('Schema')) {
        violations.push({
          file: relativePath,
          line: 1,
          rule: 'ZodSchemaSuffix',
          section: 'Sección 4.2 (Tipado y TypeScript)',
          message: `El esquema Zod "${varName}" no termina con el sufijo "Schema" (ej: ${varName}Schema).`,
          severity: 'WARNING',
        });
      }
    }
  }

  return violations;
}

// --------------------------------------------------------------------------
// EJECUCIÓN PRINCIPAL
// --------------------------------------------------------------------------

function main() {
  const isAll = process.argv.includes('--all');
  console.log('\n======================================================');
  console.log('  🛡️   VYMA FRONTEND AI HARNESS — AUDITOR CONSTITUCIONAL AST');
  console.log('======================================================');

  const files = getTargetFiles();
  console.log(
    `📁 Analizando ${files.length} archivo(s) TypeScript ${isAll ? '(Modo: Todo el proyecto)' : '(Modo: Archivos cambiados)'}...\n`
  );

  let totalErrors = 0;
  let totalWarnings = 0;
  const violationsByFile: Map<string, AuditViolation[]> = new Map();

  for (const file of files) {
    const violations = auditFile(file);
    if (violations.length > 0) {
      violationsByFile.set(file, violations);
      for (const v of violations) {
        if (v.severity === 'ERROR') totalErrors++;
        else totalWarnings++;
      }
    }
  }

  if (violationsByFile.size === 0) {
    console.log(
      '✅ ¡IMPECABLE! No se detectaron violaciones a la Constitución en los archivos analizados.'
    );
    console.log('   - 0 usos de "any"');
    console.log('   - RSC boundaries respetados (0 "use client" en page/layout)');
    console.log('   - Nomenclatura PascalCase de componentes conforme');
    console.log('   - Prácticas de UI y tokens de diseño conformes\n');
    process.exit(0);
  }

  for (const [file, fileViolations] of violationsByFile.entries()) {
    const rel = path.relative(ROOT_DIR, file).replace(/\\/g, '/');
    console.log(`📄 [${rel}]`);
    for (const v of fileViolations) {
      const badge = v.severity === 'ERROR' ? '❌ [ERROR]' : '⚠️ [WARN]';
      console.log(`   ${badge} L${v.line} (${v.rule}): ${v.message}`);
      console.log(`      ↳ Referencia: ${v.section}`);
    }
    console.log('');
  }

  console.log('------------------------------------------------------');
  console.log(
    `Resumen de Auditoría: ${totalErrors} Error(es), ${totalWarnings} Advertencia(s) en ${violationsByFile.size} archivo(s).`
  );

  if (totalErrors > 0) {
    console.log(
      '\n🚫 FALLO DE ARNÉS: Se encontraron errores constitucionales bloqueantes.'
    );
    console.log(
      '   Los agentes de IA deben corregir estos puntos antes de declarar completada la tarea o hacer PR.\n'
    );
    process.exit(1);
  } else {
    console.log('\n⚠️ Pase con advertencias. Revisa los puntos sugeridos antes de finalizar.\n');
    process.exit(0);
  }
}

if (require.main === module) {
  main();
}
