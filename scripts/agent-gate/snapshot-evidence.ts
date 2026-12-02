/**
 * Pure evidence validation for the trusted PR collector.
 * This module does not call GitHub, execute candidate code, or authorize merges.
 * The trusted caller must fetch every page and both recursive Git trees.
 */
export interface CompletePage<T> {
  page: number;
  perPage: number;
  totalCount: number;
  items: T[];
  hasNext: boolean;
}

export interface TreeEntry {
  path: string;
  mode: string;
  type: string;
  sha: string;
}

export interface ChangedPath {
  filename: string;
  previousFilename?: string;
  status: string;
}

export interface EvidenceIssue {
  code: 'PAGINATION' | 'TREE_TRUNCATED' | 'UNSAFE_PATH' | 'UNSUPPORTED_MODE' | 'UNEXPLAINED_TREE_CHANGE' | 'DUPLICATE_PATH';
  detail: string;
}

const safeGitPath = (path: string): boolean =>
  Boolean(path) && !path.startsWith('/') && !path.includes('\\') &&
  !path.includes('\0') &&
  path.split('/').every((part) => part !== '' && part !== '.' && part !== '..');

export function validateCompletePages<T>(pages: CompletePage<T>[]): EvidenceIssue[] {
  const issues: EvidenceIssue[] = [];
  if (pages.length === 0) return [{ code: 'PAGINATION', detail: 'Nenhuma página recebida.' }];
  const ordered = [...pages].sort((a, b) => a.page - b.page);
  const expectedTotal = ordered[0].totalCount;
  const expectedPerPage = ordered[0].perPage;
  if (ordered[0].page !== 1) issues.push({ code: 'PAGINATION', detail: 'A primeira página não é 1.' });
  ordered.forEach((page, index) => {
    if (page.page !== index + 1 || page.totalCount !== expectedTotal || page.perPage !== expectedPerPage) {
      issues.push({ code: 'PAGINATION', detail: 'Sequência, total ou tamanho de página inconsistente.' });
    }
    if (page.hasNext !== (index < ordered.length - 1)) {
      issues.push({ code: 'PAGINATION', detail: 'Indicador hasNext não corresponde às páginas recebidas.' });
    }
  });
  if (ordered.reduce((sum, page) => sum + page.items.length, 0) !== expectedTotal) {
    issues.push({ code: 'PAGINATION', detail: 'Quantidade coletada difere do total informado pela API.' });
  }
  return issues;
}

/**
 * Compare the changed-file API snapshot with complete base/head Git trees.
 * Renames must include both old and new paths. Any unsupported Git object/mode
 * is rejected; no attempt is made to infer a rename from similarity.
 */
export function validateTreeEvidence(args: {
  baseTree: TreeEntry[];
  headTree: TreeEntry[];
  baseTruncated: boolean;
  headTruncated: boolean;
  changedFiles: ChangedPath[];
}): EvidenceIssue[] {
  const issues: EvidenceIssue[] = [];
  if (args.baseTruncated || args.headTruncated) {
    issues.push({ code: 'TREE_TRUNCATED', detail: 'Árvore Git recursiva truncada.' });
    return issues;
  }
  // Recursive Git Trees also return directory entries; compare leaf objects only,
  // otherwise parent tree SHA changes would look like unexplained file edits.
  const baseLeaves = args.baseTree.filter((entry) => entry.type !== 'tree' && entry.mode !== '040000');
  const headLeaves = args.headTree.filter((entry) => entry.type !== 'tree' && entry.mode !== '040000');
  const base = new Map(baseLeaves.map((entry) => [entry.path, entry]));
  const head = new Map(headLeaves.map((entry) => [entry.path, entry]));
  if (base.size !== baseLeaves.length || head.size !== headLeaves.length) {
    issues.push({ code: 'DUPLICATE_PATH', detail: 'Caminho duplicado na árvore Git.' });
  }

  const changed = new Map<string, ChangedPath>();
  for (const file of args.changedFiles) {
    for (const path of [file.previousFilename, file.filename].filter((p): p is string => Boolean(p))) {
      if (!safeGitPath(path)) issues.push({ code: 'UNSAFE_PATH', detail: path });
      if (changed.has(path)) issues.push({ code: 'DUPLICATE_PATH', detail: path });
      changed.set(path, file);
    }
  }

  const allPaths = new Set([...base.keys(), ...head.keys()]);
  for (const path of allPaths) {
    const before = base.get(path);
    const after = head.get(path);
    if (before?.sha === after?.sha && before?.mode === after?.mode && before?.type === after?.type) continue;
    if (!changed.has(path)) issues.push({ code: 'UNEXPLAINED_TREE_CHANGE', detail: path });
  }

  for (const [path, file] of changed.entries()) {
    const before = base.get(path);
    const after = head.get(path);
    if (!before && !after) {
      issues.push({ code: 'UNEXPLAINED_TREE_CHANGE', detail: `${path}: ausente nas duas árvores` });
      continue;
    }
    if (file.status === 'added' && (!after || before)) {
      issues.push({ code: 'UNEXPLAINED_TREE_CHANGE', detail: `${path}: status added incompatível com árvores` });
    } else if (file.status === 'removed' && (!before || after)) {
      issues.push({ code: 'UNEXPLAINED_TREE_CHANGE', detail: `${path}: status removed incompatível com árvores` });
    } else if (file.status === 'modified' && (!before || !after)) {
      issues.push({ code: 'UNEXPLAINED_TREE_CHANGE', detail: `${path}: status modified incompatível com árvores` });
    }
    for (const entry of [before, after].filter((item): item is TreeEntry => Boolean(item))) {
      if (entry.mode === '120000' || entry.type === 'commit' || entry.mode === '160000') {
        issues.push({ code: 'UNSUPPORTED_MODE', detail: `${path}: ${entry.mode}/${entry.type}` });
      } else if (!['100644'].includes(entry.mode) || entry.type !== 'blob') {
        issues.push({ code: 'UNSUPPORTED_MODE', detail: `${path}: ${entry.mode}/${entry.type}` });
      }
    }
  }
  return issues;
}
