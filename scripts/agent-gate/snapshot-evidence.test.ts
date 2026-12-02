import assert from 'node:assert/strict';
import test from 'node:test';
import { validateCompletePages, validateTreeEvidence, type CompletePage, type TreeEntry } from './snapshot-evidence.ts';

test('aceita paginação completa e consistente', () => {
  const pages: CompletePage<number>[] = [
    { page: 1, perPage: 2, totalCount: 3, items: [1, 2], hasNext: true },
    { page: 2, perPage: 2, totalCount: 3, items: [3], hasNext: false },
  ];
  assert.deepEqual(validateCompletePages(pages), []);
});

test('bloqueia página ausente, total inconsistente e hasNext enganoso', () => {
  const incomplete: CompletePage<number>[] = [
    { page: 1, perPage: 2, totalCount: 3, items: [1, 2], hasNext: true },
  ];
  assert.ok(validateCompletePages(incomplete).some((issue) => issue.code === 'PAGINATION'));
});

test('bloqueia árvore recursiva truncada', () => {
  assert.equal(validateTreeEvidence({
    baseTree: [], headTree: [], baseTruncated: true, headTruncated: false, changedFiles: [],
  })[0].code, 'TREE_TRUNCATED');
});

test('aceita alteração regular explicada pela lista de arquivos', () => {
  const base: TreeEntry[] = [{ path: 'src/game/a.ts', mode: '100644', type: 'blob', sha: 'old' }];
  const head: TreeEntry[] = [{ path: 'src/game/a.ts', mode: '100644', type: 'blob', sha: 'new' }];
  assert.deepEqual(validateTreeEvidence({
    baseTree: base, headTree: head, baseTruncated: false, headTruncated: false,
    changedFiles: [{ filename: 'src/game/a.ts', status: 'modified' }],
  }), []);
});

test('bloqueia symlink, submódulo e modo executável', () => {
  for (const mode of ['120000', '160000', '100755']) {
    const issues = validateTreeEvidence({
      baseTree: [], headTree: [{ path: 'src/game/a.ts', mode, type: mode === '160000' ? 'commit' : 'blob', sha: 'x' }],
      baseTruncated: false, headTruncated: false,
      changedFiles: [{ filename: 'src/game/a.ts', status: 'added' }],
    });
    assert.ok(issues.some((issue) => issue.code === 'UNSUPPORTED_MODE'), mode);
  }
});

test('bloqueia alteração na árvore não listada e caminhos inseguros', () => {
  const issues = validateTreeEvidence({
    baseTree: [], headTree: [{ path: 'src/game/hidden.ts', mode: '100644', type: 'blob', sha: 'x' }],
    baseTruncated: false, headTruncated: false,
    changedFiles: [{ filename: 'src/game/../hidden.ts', status: 'added' }],
  });
  assert.ok(issues.some((issue) => issue.code === 'UNSAFE_PATH'));
  assert.ok(issues.some((issue) => issue.code === 'UNEXPLAINED_TREE_CHANGE'));
});
