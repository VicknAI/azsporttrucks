import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import ts from 'typescript';

// Keep the relative imports between the designer, chassis guide and quote service intact.
export function compileDesigner(extra = []) {
  const base = resolve(tmpdir());
  const root = mkdtempSync(join(base, 'azst-designer-tests-'));
  // Some test modules have top-level awaits between test declarations.
  process.on('exit', () => {
    if (dirname(root) === base) rmSync(root, { recursive: true, force: true });
  });
  for (const path of [
    'lib/chassis-data',
    ...[
      'manifest',
      'render',
      'studio',
      'storage',
      'export',
      'quote',
      'parts',
    ].map((name) => `lib/designer/${name}`),
    ...extra,
  ]) {
    const src = readFileSync(new URL(`../${path}.ts`, import.meta.url), 'utf8');
    const output = ts
      .transpileModule(src, {
        compilerOptions: {
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ES2022,
        },
      })
      .outputText.replace(/(from\s+['"])(\.[^'"]+)(['"])/g, '$1$2.mjs$3');
    const dest = join(root, path + '.mjs');
    mkdirSync(join(dest, '..'), { recursive: true });
    writeFileSync(dest, output);
  }
  return root;
}
