import { useEffect, useMemo, useState, type FormEvent } from 'react';

type Repo = { full_name: string; default_branch?: string; private: boolean; description?: string | null; html_url?: string };
type TreeEntry = { path: string; type: string; size?: number };
type ReadFile = { repository: string; path: string; ref: string; sha?: string; content: string };
type Proposal = { summary: string; unified_diff: string; applied: false; source_sha?: string; provider?: string; model?: string };

type Props = { apiBase: string; accessToken: string };

async function api<T>(url: string, token: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: { Accept: 'application/json', Authorization: 'Bearer ' + token,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...init.headers },
  });
  const payload = await response.json() as T & { error?: string };
  if (!response.ok) throw new Error(payload.error || 'Falha ao consultar a integração GitHub.');
  return payload;
}

export function CowilaGitHubPanel({ apiBase, accessToken }: Props) {
  const base = useMemo(() => apiBase.replace(/\/$/, ''), [apiBase]);
  const [repos, setRepos] = useState<Repo[]>([]);
  const [repository, setRepository] = useState('');
  const [ref, setRef] = useState('HEAD');
  const [tree, setTree] = useState<TreeEntry[]>([]);
  const [file, setFile] = useState<ReadFile | null>(null);
  const [query, setQuery] = useState('');
  const [matches, setMatches] = useState<{ path: string; name: string; html_url?: string }[]>([]);
  const [instruction, setInstruction] = useState('');
  const [proposal, setProposal] = useState<Proposal | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('Carregando repositórios autorizados…');

  useEffect(() => {
    let active = true;
    void api<{ repositories: Repo[] }>(base + '/v1/github/repositories', accessToken)
      .then((result) => {
        if (!active) return;
        setRepos(result.repositories);
        setRepository(result.repositories[0]?.full_name ?? '');
        setNotice(result.repositories.length ? 'Repositórios selecionados pela instalação do GitHub App.' : 'Nenhum repositório selecionado para a Cowila.');
      })
      .catch((reason: unknown) => { if (active) { setError(reason instanceof Error ? reason.message : 'Falha ao listar repositórios.'); setNotice('Integração não configurada.'); } });
    return () => { active = false; };
  }, [base, accessToken]);

  useEffect(() => {
    if (!repository) { setTree([]); return; }
    let active = true;
    setBusy(true);
    void api<{ entries: TreeEntry[]; truncated: boolean }>(
      base + '/v1/github/tree?' + new URLSearchParams({ repository, ref }), accessToken)
      .then((result) => { if (active) { setTree(result.entries); setNotice(result.truncated ? 'Árvore parcial: o GitHub limitou a quantidade de arquivos.' : 'Estrutura carregada.'); } })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : 'Falha ao ler a estrutura.'); })
      .finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [base, accessToken, repository, ref]);

  async function openFile(path: string) {
    setBusy(true); setError(''); setProposal(null);
    try {
      const result = await api<ReadFile>(base + '/v1/github/file?' + new URLSearchParams({ repository, path, ref }), accessToken);
      setFile(result);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Não foi possível ler o arquivo.'); }
    finally { setBusy(false); }
  }

  async function searchCode(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const result = await api<{ items: typeof matches }>(base + '/v1/github/search', accessToken,
        { method: 'POST', body: JSON.stringify({ repository, query }) });
      setMatches(result.items);
      setNotice('Resultados da pesquisa no repositório selecionado.');
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Falha na pesquisa.'); }
    finally { setBusy(false); }
  }

  async function proposeChange(event: FormEvent) {
    event.preventDefault();
    if (!file || !instruction.trim()) return;
    setBusy(true); setError(''); setProposal(null);
    try {
      const result = await api<Proposal>(base + '/v1/github/propose', accessToken,
        { method: 'POST', body: JSON.stringify({ repository, path: file.path, ref, instruction }) });
      setProposal(result);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Falha ao gerar proposta.'); }
    finally { setBusy(false); }
  }

  return (
    <section className="grid gap-4 p-4 xl:grid-cols-[minmax(260px,0.85fr)_minmax(0,1.5fr)]">
      <aside className="space-y-3">
        <div>
          <h2 className="text-lg font-semibold text-cyan-100">Explorador GitHub</h2>
          <p className="mt-1 text-xs text-slate-400">Leitura profunda e propostas de alterações. Nenhuma alteração é aplicada ao repositório.</p>
        </div>
        <label className="block text-xs text-slate-300">Repositório autorizado
          <select value={repository} onChange={(event) => { setRepository(event.target.value); setFile(null); setProposal(null); }} className="mt-1 w-full rounded-lg border border-white/10 bg-slate-950 p-2 text-sm">
            {!repos.length && <option value="">Nenhum repositório</option>}
            {repos.map((item) => <option key={item.full_name} value={item.full_name}>{item.full_name}{item.private ? ' · privado' : ''}</option>)}
          </select>
        </label>
        <label className="block text-xs text-slate-300">Branch / referência
          <input value={ref} onChange={(event) => setRef(event.target.value)} className="mt-1 w-full rounded-lg border border-white/10 bg-slate-950 p-2 text-sm" placeholder="main" />
        </label>
        <form onSubmit={searchCode} className="flex gap-2">
          <input value={query} onChange={(event) => setQuery(event.target.value)} className="min-w-0 flex-1 rounded-lg border border-white/10 bg-slate-950 p-2 text-sm" placeholder="Pesquisar função, classe ou termo" />
          <button disabled={busy || !repository || !query.trim()} className="rounded-lg bg-cyan-300 px-3 text-xs font-bold text-slate-950 disabled:opacity-40">Buscar</button>
        </form>
        {matches.length > 0 && <div className="rounded-xl border border-cyan-300/15 p-2">
          <p className="mb-2 text-xs font-semibold text-cyan-200">Resultados</p>
          {matches.map((item) => <button key={item.path} onClick={() => void openFile(item.path)} className="block w-full truncate rounded px-2 py-1.5 text-left text-xs text-slate-300 hover:bg-white/5">{item.path}</button>)}
        </div>}
        <div className="rounded-xl border border-white/10 p-2">
          <div className="mb-2 flex items-center justify-between"><span className="text-xs font-semibold text-slate-200">Arquivos do repositório</span><span className="text-[10px] text-slate-500">{tree.length}</span></div>
          <div className="max-h-[420px] space-y-0.5 overflow-auto">
            {tree.filter((item) => item.type === 'blob').map((item) => <button key={item.path} onClick={() => void openFile(item.path)} className={'block w-full truncate rounded px-2 py-1 text-left text-xs ' + (file?.path === item.path ? 'bg-cyan-300/15 text-cyan-100' : 'text-slate-400 hover:bg-white/5 hover:text-slate-100')}>{item.path}</button>)}
            {!tree.length && <p className="p-2 text-xs text-slate-500">{notice}</p>}
          </div>
        </div>
      </aside>
      <div className="min-w-0 space-y-3">
        {error && <p role="alert" className="rounded-lg border border-rose-300/20 bg-rose-950/30 p-3 text-xs text-rose-200">{error}</p>}
        <p className="text-xs text-slate-500">{notice}{busy ? ' · processando…' : ''}</p>
        {file ? <>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 p-3">
            <div className="min-w-0"><p className="truncate text-sm font-semibold text-cyan-100">{file.path}</p><p className="text-[10px] text-slate-500">{file.repository} · {file.ref} · SHA {file.sha?.slice(0, 10)}</p></div>
            <span className="rounded-full border border-emerald-300/20 px-2 py-1 text-[10px] text-emerald-200">Somente leitura</span>
          </div>
          <pre className="max-h-[430px] overflow-auto rounded-xl border border-white/10 bg-slate-950 p-3 text-xs leading-5 text-slate-300"><code>{file.content}</code></pre>
          <form onSubmit={proposeChange} className="space-y-2 rounded-xl border border-violet-300/20 bg-violet-950/10 p-3">
            <h3 className="text-sm font-semibold text-violet-100">Propor alteração com a Cowila</h3>
            <textarea value={instruction} onChange={(event) => setInstruction(event.target.value)} maxLength={2000} rows={3} className="w-full rounded-lg border border-white/10 bg-slate-950 p-2 text-sm" placeholder="Descreva o que deseja melhorar neste arquivo…" />
            <button disabled={busy || !instruction.trim()} className="rounded-lg bg-violet-300 px-4 py-2 text-xs font-bold text-slate-950 disabled:opacity-40">{busy ? 'Preparando…' : 'Gerar proposta (não aplicar)'}</button>
          </form>
          {proposal && <div className="space-y-2 rounded-xl border border-emerald-300/20 bg-emerald-950/10 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-sm font-semibold text-emerald-100">Proposta preparada</h3><span className="text-[10px] text-emerald-200">Não aplicada</span></div>
            <p className="whitespace-pre-wrap text-xs text-slate-300">{proposal.summary}</p>
            <pre className="max-h-[360px] overflow-auto rounded-lg bg-slate-950 p-3 text-xs leading-5 text-slate-300">{proposal.unified_diff || 'Nenhum diff seguro foi produzido.'}</pre>
            <p className="text-[10px] text-slate-500">Origem: {proposal.provider} · {proposal.model} · SHA fonte {proposal.source_sha?.slice(0, 10)}</p>
          </div>}
        </> : <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-slate-500">Selecione um arquivo na árvore para ler o código e solicitar uma proposta de alteração.</div>}
      </div>
    </section>
  );
}
