// B1294e (31/12/1969 já guardado na ficha) é testada junto com a B1294, no teste_b1294.mjs. Aqui só roda o mesmo teste.
import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const r = spawnSync(process.execPath, ['--no-warnings', path.join(path.dirname(fileURLToPath(import.meta.url)), 'teste_b1294.mjs')], { env: process.env, encoding: 'utf8', timeout: 180000 });
process.stdout.write(String(r.stdout || '').replace(/teste_b1294:/, 'teste_b1294e:')); process.exitCode = r.status === null ? 1 : r.status;
