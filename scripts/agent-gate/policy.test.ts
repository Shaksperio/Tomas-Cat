import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_GATE_CONFIG, evaluateGate, isSafePath, type GateInput } from './policy.ts';

const config = { ...DEFAULT_GATE_CONFIG, agentAuthors: ['agent-bot'] };
const ok: GateInput = {
  headSha: 'a'.repeat(40),
  author: 'agent-bot', headRef: 'claude/novo-recurso', headRepo: 'o/r', baseRepo: 'o/r', openAgentPrs: 0,
  reviews: [], labels: ['agent-pr'], baseRef: 'main', draft: false, mergedToday: 0,
  files: [{ filename: 'src/game/shop/catalog.ts', additions: 10, deletions: 2 }, { filename: 'docs/release-notes.md', additions: 3, deletions: 0 }],
  checks: [{ name: 'build', status: 'completed', conclusion: 'success', headSha: 'a'.repeat(40) }, { name: 'deploy', status: 'completed', conclusion: 'skipped', headSha: 'a'.repeat(40), skipAuthorized: true }],
};
const reasonsFor = (patch: Partial<GateInput>) => evaluateGate({ ...ok, ...patch }, config).reasons.join(' | ');

test('PR comum dentro das regras não exige revisão humana rotineira', () => {
  assert.deepEqual(evaluateGate(ok, config), { allow: true, reasons: [] });
});

test('sem rótulo, base errada ou rascunho: não libera', () => {
  assert.match(reasonsFor({ labels: [] }), /rótulo/);
  assert.match(reasonsFor({ baseRef: 'dev' }), /Base/);
  assert.match(reasonsFor({ draft: true }), /rascunho/);
});

test('documentos de arquitetura, quadro e arquivos sensíveis exigem autorização humana', () => {
  for (const filename of [
    '.github/workflows/deploy-pages.yml', 'firestore.rules', 'workers/cowila-auth/src/index.ts',
    'package.json', 'src/firebase/client.ts', 'src/game/saves/saveSelection.ts',
    'scripts/agent-gate/policy.ts', '.env.example', 'src/game/auth-token.ts', 'AGENTS.md',
    'docs/TASK-BOARD.md', 'docs/architecture/HUMAN-GATE.md',
    'docs/architecture/AUTONOMOUS-ENGINEERING-AND-RELEASES.md',
    'docs/architecture/AI-COORDINATION.md', 'docs/architecture/gameplay/overview.md',
  ]) {
    assert.match(reasonsFor({ files: [{ filename, additions: 1, deletions: 0 }] }), /sensível/, filename);
  }
});

test('arquivo fora das pastas permitidas é recusado', () => {
  assert.match(reasonsFor({ files: [{ filename: 'src/components/GameHUD.tsx', additions: 1, deletions: 0 }] }), /fora das pastas/);
});

test('checks falhos, cancelados, ignorados, pendentes ou ausentes não liberam', () => {
  const build = (conclusion: string | null, status = 'completed') => [{ name: 'build', status, conclusion, headSha: 'a'.repeat(40) }];
  assert.match(reasonsFor({ checks: build('failure') }), /não aprovado/);
  assert.match(reasonsFor({ checks: build('cancelled') }), /não aprovado/);
  assert.match(reasonsFor({ checks: build('skipped') }), /não aprovado/);
  assert.match(reasonsFor({ checks: build(null, 'in_progress') }), /andamento/);
  assert.match(reasonsFor({ checks: [] }), /ausente/);
  assert.match(reasonsFor({ checks: [...ok.checks, { name: 'lint', status: 'completed', conclusion: 'cancelled', headSha: 'a'.repeat(40) }] }), /lint/);
});

test('jobs exclusivos de publicação podem ser ignorados em PR', () => {
  const checks = [
    { name: 'build', status: 'completed', conclusion: 'success', headSha: 'a'.repeat(40) },
    { name: 'deploy', status: 'completed', conclusion: 'skipped', headSha: 'a'.repeat(40), skipAuthorized: true },
    { name: 'Post-deploy health check', status: 'completed', conclusion: 'skipped', headSha: 'a'.repeat(40), skipAuthorized: true },
  ];
  assert.deepEqual(evaluateGate({ ...ok, checks }, config), { allow: true, reasons: [] });
});

test('check skipped sem autorização contextual é bloqueado', () => {
  const unauthorized = [
    { name: 'build', status: 'completed', conclusion: 'success', headSha: 'a'.repeat(40) },
    { name: 'deploy', status: 'completed', conclusion: 'skipped', headSha: 'a'.repeat(40) },
  ];
  assert.match(reasonsFor({ checks: unauthorized }), /deploy.*skipped/);
});

test('rótulo não substitui autor, branch ou origem permitidos', () => {
  assert.match(reasonsFor({ author: 'intruso' }), /não está na lista/);
  assert.match(evaluateGate(ok).reasons.join('|'), /não está na lista/);
  assert.match(reasonsFor({ headRef: 'feature/x' }), /fora do padrão/);
  assert.match(reasonsFor({ headRepo: 'fork/r' }), /fork/);
});

test('check de outro SHA não satisfaz requisito do HEAD atual', () => {
  const stale = [{ name: 'build', status: 'completed', conclusion: 'success', headSha: 'b'.repeat(40) }];
  assert.match(reasonsFor({ checks: stale }), /SHA atual/);
  assert.match(reasonsFor({ checks: stale }), /SHA diferente/);
});

test('uma PR de agente concorrente bloqueia nova proposta', () => {
  assert.match(reasonsFor({ openAgentPrs: 1 }), /outra PR de agente aberta/);
});

test('renomeações, exclusões e caminhos suspeitos são avaliados', () => {
  assert.match(reasonsFor({ files: [{ filename: 'src/game/x.ts', previousFilename: 'workers/cowila-auth/src/index.ts', status: 'renamed', additions: 0, deletions: 0 }] }), /sensível/);
  assert.match(reasonsFor({ files: [{ filename: 'src/game/shop/shop.test.ts', status: 'removed', additions: 0, deletions: 40 }] }), /excluir testes/);
  assert.match(reasonsFor({ files: [{ filename: 'src/game/.hidden.ts', additions: 1, deletions: 0 }] }), /oculto/);
  assert.match(reasonsFor({ files: [{ filename: 'src/game/../../x.ts', additions: 1, deletions: 0 }] }), /suspeito/);
  assert.match(reasonsFor({ files: [{ filename: 'tsconfig.json', additions: 1, deletions: 0 }] }), /sensível/);
  assert.equal(isSafePath('src/game/a.ts'), true);
  for (const bad of ['/etc/passwd', 'a//b', 'a/../b', 'a\\b', 'a/%2e%2e/b', '.env', 'src/.x']) assert.equal(isSafePath(bad), false, bad);
});

test('limites de tamanho e teto diário', () => {
  const many = Array.from({ length: DEFAULT_GATE_CONFIG.maxFiles + 1 }, (_, i) => ({ filename: `src/game/f${i}.ts`, additions: 1, deletions: 0 }));
  assert.match(reasonsFor({ files: many }), /arquivos/);
  assert.match(reasonsFor({ files: [{ filename: 'src/game/big.ts', additions: 2000, deletions: 0 }] }), /linhas/);
  assert.match(reasonsFor({ mergedToday: DEFAULT_GATE_CONFIG.maxPerDay }), /Teto diário/);
  assert.match(reasonsFor({ files: [] }), /sem arquivos/);
});
