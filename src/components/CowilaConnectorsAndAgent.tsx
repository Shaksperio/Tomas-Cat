import { useEffect, useMemo, useState, type FormEvent } from 'react';

type Connector = {
  id: string; name: string; status: string; access: string; mode: string; depth: string;
  capabilities: string[]; missing?: string[]; writes_enabled: boolean;
};
type Repo = { full_name: string; default_branch?: string; private: boolean };
type Workspace = { task_id: string; files: number; approved: boolean; repository: string; ref: string };
type WorkspaceDiff = { changes: { path: string; diff: string }[]; approved: boolean };
type AgentPlan = {
  title?: string; objective?: string; repository_assessment?: string;
  plan?: { step?: number; action?: string; files?: string[] }[];
  proposed_commands?: { command?: string; purpose?: string; approval_required?: boolean }[];
  risks?: string[]; acceptance_criteria?: string[]; unknowns?: string[];
};

async function request<T>(url: string, token: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, { ...init, headers: {
    Accept: 'application/json', Authorization: 'Bearer ' + token,
    ...(init?.body ? { 'Content-Type': 'application/json' } : {}), ...init?.headers,
  }});
  const data = await response.json() as T & { error?: string };
  if (!response.ok) throw new Error(data.error || 'A solicitação não foi concluída.');
  return data;
}

const labels: Record<string, string> = {
  configured_not_verified: 'Configurado · falta validar',
  not_configured: 'Não configurado',
  adapter_required: 'Adaptador necessário',
};

export function CowilaConnectorsPanel({ apiBase, accessToken }: { apiBase: string; accessToken: string }) {
  const [items, setItems] = useState<Connector[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const base = useMemo(() => apiBase.replace(/\/$/, ''), [apiBase]);
  useEffect(() => {
    let active = true;
    void request<{ connectors: Connector[] }>(base + '/v1/connectors', accessToken)
      .then((result) => { if (active) setItems(result.connectors); })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : 'Falha ao consultar conectores.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [base, accessToken]);
  return <section className="space-y-4 p-4">
    <div><h2 className="text-lg font-semibold text-cyan-100">Central de conectores</h2>
      <p className="mt-1 text-xs text-slate-400">Cada serviço tem credenciais, permissões e recursos selecionados separadamente. Segredos nunca são enviados ao navegador.</p></div>
    {error && <p role="alert" className="rounded-lg border border-rose-300/20 p-3 text-xs text-rose-200">{error}</p>}
    {loading && <p className="text-xs text-slate-400">Consultando configurações do runtime…</p>}
    <div className="grid gap-3 md:grid-cols-2">
      {items.map((item) => <article key={item.id} className="rounded-xl border border-white/10 bg-slate-950/50 p-4">
        <div className="flex items-center justify-between gap-2"><h3 className="font-semibold text-slate-100">{item.name}</h3>
          <span className="rounded-full border border-white/10 px-2 py-1 text-[10px] text-slate-300">{labels[item.status] || item.status}</span></div>
        <p className="mt-2 text-xs text-slate-400">Acesso: {item.access} · Modo: {item.mode} · Profundidade: {item.depth}</p>
        <p className="mt-2 text-xs text-slate-300">{item.capabilities.length ? item.capabilities.join(' · ') : 'As operações deste conector ainda não estão habilitadas.'}</p>
        {item.missing?.length ? <div className="mt-3 rounded-lg bg-amber-950/20 p-2"><p className="text-[10px] font-semibold text-amber-200">Configuração pendente</p><ul className="mt-1 list-disc pl-4 text-[10px] text-slate-400">{item.missing.map((name) => <li key={name}>{name}</li>)}</ul></div> : null}
        <p className="mt-3 text-[10px] text-slate-500">{item.writes_enabled ? 'Operações de escrita habilitadas' : 'Sem permissão de escrita remota'}</p>
      </article>)}
    </div>
    <div className="rounded-xl border border-white/10 p-4 text-xs text-slate-400">
      <p className="font-semibold text-slate-200">Onde configurar</p>
      <p className="mt-1">GitHub Codespaces → Shaksperio/Cowila-Ia → Settings → Secrets and variables → Codespaces.</p>
      <p className="mt-2">GitHub usa o GitHub App já documentado. Cloudflare usa API Token com escopo mínimo e allowlist de recursos. Firebase usa service account com IAM mínimo e allowlist de projetos. Nunca cole chaves nesta interface nem no chat.</p>
      <p className="mt-2">Um conector só aparece como operacional depois de implementar e validar o adaptador específico; a presença de Secrets, isoladamente, não comprova conectividade.</p>
    </div>
  </section>;
}

export function CowilaDevAgentPanel({ apiBase, accessToken }: { apiBase: string; accessToken: string }) {
  const base = useMemo(() => apiBase.replace(/\/$/, ''), [apiBase]);
  const [repos, setRepos] = useState<Repo[]>([]);
  const [repository, setRepository] = useState('');
  const [ref, setRef] = useState('HEAD');
  const [task, setTask] = useState('');
  const [plan, setPlan] = useState<AgentPlan | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [workspace, setWorkspace] = useState<Workspace | null>(null);
  const [workspaceDiff, setWorkspaceDiff] = useState<WorkspaceDiff | null>(null);
  const [editPath, setEditPath] = useState('');
  const [editContent, setEditContent] = useState('');
  const [workspaceBusy, setWorkspaceBusy] = useState(false);
  useEffect(() => {
    let active = true;
    void request<{ repositories: Repo[] }>(base + '/v1/github/repositories', accessToken)
      .then((result) => { if (active) { setRepos(result.repositories); setRepository(result.repositories[0]?.full_name || ''); } })
      .catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : 'Não foi possível listar projetos.'); });
    return () => { active = false; };
  }, [base, accessToken]);
  async function createPlan(event: FormEvent) {
    event.preventDefault(); setBusy(true); setError(''); setPlan(null);
    try {
      const result = await request<{ plan: AgentPlan }>(base + '/v1/dev-agent/plan', accessToken,
        { method: 'POST', body: JSON.stringify({ repository, ref, task }) });
      setPlan(result.plan);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Falha ao planejar a tarefa.'); }
    finally { setBusy(false); }
  }
  async function createWorkspace() {
    setWorkspaceBusy(true); setError(''); setWorkspaceDiff(null);
    try {
      const result = await request<Workspace>(base + '/v1/dev-agent/workspace/create', accessToken,
        { method: 'POST', body: JSON.stringify({ repository, ref }) });
      setWorkspace(result);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Falha ao criar workspace.'); }
    finally { setWorkspaceBusy(false); }
  }
  async function approveWorkspace() {
    if (!workspace) return;
    setWorkspaceBusy(true); setError('');
    try {
      await request(base + '/v1/dev-agent/workspace/approve', accessToken,
        { method: 'POST', body: JSON.stringify({ task_id: workspace.task_id }) });
      setWorkspace({ ...workspace, approved: true });
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Falha ao aprovar tarefa.'); }
    finally { setWorkspaceBusy(false); }
  }
  async function saveWorkspaceFile() {
    if (!workspace || !workspace.approved) return;
    setWorkspaceBusy(true); setError('');
    try {
      await request(base + '/v1/dev-agent/workspace/write', accessToken,
        { method: 'POST', body: JSON.stringify({ task_id: workspace.task_id, path: editPath, content: editContent }) });
      const result = await request<WorkspaceDiff>(base + '/v1/dev-agent/workspace/diff?task_id=' + encodeURIComponent(workspace.task_id), accessToken);
      setWorkspaceDiff(result);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Falha ao editar arquivo.'); }
    finally { setWorkspaceBusy(false); }
  }
  async function loadWorkspaceFile(path: string) {
    if (!workspace) return;
    setEditPath(path); setWorkspaceBusy(true);
    try {
      const result = await request<{ content: string }>(base + '/v1/dev-agent/workspace/file?task_id=' + encodeURIComponent(workspace.task_id) + '&path=' + encodeURIComponent(path), accessToken);
      setEditContent(result.content);
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Falha ao abrir arquivo.'); }
    finally { setWorkspaceBusy(false); }
  }
  }
  return <section className="space-y-4 p-4">
    <div><h2 className="text-lg font-semibold text-violet-100">Agente de desenvolvimento</h2>
      <p className="mt-1 text-xs text-slate-400">Fluxo de engenharia: analisar o projeto, criar snapshot isolado, aprovar a tarefa e editar arquivos localmente. Sem comandos ou escrita remota.</p></div>
    <div className="rounded-xl border border-amber-300/20 bg-amber-950/10 p-3 text-xs text-amber-100">Permissões: workspace descartável local; cada tarefa exige aprovação antes de editar. Não executa comandos nem grava no GitHub. Testes, builds, deploys, publicação e merge seguem bloqueados.</div>
    <form onSubmit={createPlan} className="space-y-3 rounded-xl border border-white/10 p-4">
      <label className="block text-xs text-slate-300">Projeto autorizado
        <select value={repository} onChange={(event) => { setRepository(event.target.value); setPlan(null); }} className="mt-1 w-full rounded-lg border border-white/10 bg-slate-950 p-2 text-sm">
          {!repos.length && <option value="">Nenhum repositório disponível</option>}
          {repos.map((repo) => <option key={repo.full_name} value={repo.full_name}>{repo.full_name}{repo.private ? ' · privado' : ''}</option>)}
        </select>
      </label>
      <label className="block text-xs text-slate-300">Branch / referência
        <input value={ref} onChange={(event) => setRef(event.target.value)} className="mt-1 w-full rounded-lg border border-white/10 bg-slate-950 p-2 text-sm" />
      </label>
      <label className="block text-xs text-slate-300">O que a Cowila deve desenvolver?
        <textarea value={task} onChange={(event) => setTask(event.target.value)} maxLength={4000} rows={4} placeholder="Ex.: criar um painel administrativo responsivo, preservar a arquitetura atual e integrar autenticação…" className="mt-1 w-full rounded-lg border border-white/10 bg-slate-950 p-3 text-sm" />
      </label>
      <button disabled={busy || !repository || !task.trim()} className="rounded-lg bg-violet-300 px-4 py-2 text-xs font-bold text-slate-950 disabled:opacity-40">{busy ? 'Analisando projeto…' : 'Analisar projeto e criar plano'}</button>
    </form>
    {error && <p role="alert" className="rounded-lg border border-rose-300/20 p-3 text-xs text-rose-200">{error}</p>}
    {plan && <div className="rounded-xl border border-violet-300/20 p-4">
      <button type="button" disabled={workspaceBusy} onClick={() => void createWorkspace()} className="rounded-lg bg-violet-300 px-4 py-2 text-xs font-bold text-slate-950 disabled:opacity-40">{workspaceBusy ? 'Preparando snapshot…' : 'Criar workspace isolado desta referência'}</button>
      <p className="mt-2 text-[10px] text-slate-400">Cópia local dos arquivos textuais do repositório, vinculada à referência selecionada. Nada é enviado ao GitHub.</p>
    </div>}
    {workspace && <div className="space-y-3 rounded-xl border border-cyan-300/20 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2"><div><h3 className="text-sm font-semibold text-cyan-100">Workspace isolado</h3><p className="text-[10px] text-slate-400">{workspace.repository} · {workspace.ref} · {workspace.files} arquivos · tarefa {workspace.task_id.slice(0, 8)}</p></div>
        <span className="rounded-full border border-white/10 px-2 py-1 text-[10px]">{workspace.approved ? 'Edição aprovada' : 'Aguardando aprovação'}</span></div>
      {!workspace.approved ? <div className="rounded-lg border border-amber-300/20 p-3"><p className="text-xs text-amber-100">Aprovar esta tarefa libera somente a edição de arquivos dentro deste workspace temporário.</p><button type="button" disabled={workspaceBusy} onClick={() => void approveWorkspace()} className="mt-2 rounded-lg bg-amber-200 px-3 py-2 text-xs font-bold text-slate-950 disabled:opacity-40">Aprovar edição desta tarefa</button></div> :
      <div className="space-y-2">
        <label className="block text-xs text-slate-300">Caminho do arquivo
          <input value={editPath} onChange={(event) => setEditPath(event.target.value)} placeholder="src/App.tsx" className="mt-1 w-full rounded-lg border border-white/10 bg-slate-950 p-2 text-sm" />
        </label>
        <button type="button" disabled={workspaceBusy || !editPath.trim()} onClick={() => void loadWorkspaceFile(editPath)} className="rounded-lg border border-white/15 px-3 py-2 text-xs text-slate-200">Abrir arquivo</button>
        <textarea value={editContent} onChange={(event) => setEditContent(event.target.value)} rows={12} className="w-full rounded-lg border border-white/10 bg-slate-950 p-3 font-mono text-xs text-slate-200" placeholder="Conteúdo do arquivo…" />
        <button type="button" disabled={workspaceBusy || !editPath.trim()} onClick={() => void saveWorkspaceFile()} className="rounded-lg bg-cyan-200 px-3 py-2 text-xs font-bold text-slate-950 disabled:opacity-40">Salvar somente no workspace</button>
        {workspaceDiff?.changes.map((change) => <pre key={change.path} className="max-h-72 overflow-auto rounded-lg bg-slate-950 p-3 text-[10px] text-slate-300">{change.diff}</pre>)}
      </div>}
    </div>}
    {plan && <div className="space-y-3 rounded-xl border border-violet-300/20 p-4">
      <div><h3 className="font-semibold text-violet-100">{plan.title || 'Plano de desenvolvimento'}</h3><p className="mt-1 text-xs text-slate-300">{plan.objective}</p></div>
      {plan.repository_assessment && <p className="text-xs text-slate-400">{plan.repository_assessment}</p>}
      <div><h4 className="text-xs font-semibold text-slate-200">Etapas propostas</h4><ol className="mt-2 list-decimal space-y-2 pl-5 text-xs text-slate-300">{plan.plan?.map((step, i) => <li key={i}><span className="font-semibold">{step.action}</span>{step.files?.length ? <p className="mt-1 text-[10px] text-slate-500">Arquivos: {step.files.join(', ')}</p> : null}</li>)}</ol></div>
      {plan.proposed_commands?.length ? <div><h4 className="text-xs font-semibold text-amber-200">Comandos que exigiriam autorização</h4>{plan.proposed_commands.map((item, i) => <div key={i} className="mt-1 rounded bg-slate-950 p-2"><code className="text-[10px] text-slate-200">{item.command}</code><p className="text-[10px] text-slate-500">{item.purpose} · autorização necessária</p></div>)}</div> : null}
      {plan.risks?.length ? <div><h4 className="text-xs font-semibold text-amber-200">Riscos</h4><ul className="list-disc pl-5 text-xs text-slate-400">{plan.risks.map((x, i) => <li key={i}>{x}</li>)}</ul></div> : null}
      {plan.acceptance_criteria?.length ? <div><h4 className="text-xs font-semibold text-emerald-200">Critérios de aceitação</h4><ul className="list-disc pl-5 text-xs text-slate-300">{plan.acceptance_criteria.map((x, i) => <li key={i}>{x}</li>)}</ul></div> : null}
      {plan.unknowns?.length ? <div><h4 className="text-xs font-semibold text-slate-300">Pontos a investigar</h4><ul className="list-disc pl-5 text-xs text-slate-400">{plan.unknowns.map((x, i) => <li key={i}>{x}</li>)}</ul></div> : null}
    </div>}
  </section>;
}
