import type { SocietySimulationSnapshot } from '../simulation';
import { getSpecialistProfile } from './catalog';
import { getCowilaGithubAccessToken, hasCowilaGithubSession } from './cowilaGithubAuth';

export interface CowilaAiProposal {
  agentId: string;
  taskKind: string;
  reason: string;
  priority: number;
}

export interface CowilaAiDecision {
  tick: number;
  brief: string;
  proposals: CowilaAiProposal[];
  model?: string;
}

const endpoint = (import.meta.env.VITE_COWILA_API_URL as string | undefined)?.replace(/\/$/, '') ?? '';

export function isCowilaAiConfigured(): boolean {
  return typeof endpoint === 'string' && /^https:\/\//i.test(endpoint) && hasCowilaGithubSession();
}

export async function requestCowilaDecision(
  snapshot: SocietySimulationSnapshot,
  signal?: AbortSignal,
): Promise<CowilaAiDecision> {
  if (!isCowilaAiConfigured()) throw new Error('Cowila AI ainda não está configurada.');
  const token = await getCowilaGithubAccessToken(endpoint);
  if (!token) throw new Error('Entre com sua conta GitHub no Cowila Lab para habilitar os agentes Cowila.');
  const response = await fetch(`${endpoint}/v1/decisions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    signal,
    body: JSON.stringify({
      tick: snapshot.tick,
      resources: snapshot.resources,
      agents: snapshot.agents.map((agent) => ({
        id: agent.id,
        name: agent.displayName,
        profession: agent.profession,
        status: agent.status,
        activeTaskId: agent.activeTaskId,
        energy: agent.energy,
        health: agent.health,
        sectorId: agent.position.sectorId,
        allowedTasks: getSpecialistProfile(agent.profession)?.allowedTasks ?? [],
      })),
      recentEvents: snapshot.events.slice(-12).map((event) => event.kind),
    }),
  });
  if (!response.ok) throw new Error(`Cowila AI respondeu HTTP ${response.status}.`);
  const data = await response.json() as CowilaAiDecision;
  if (data.tick !== snapshot.tick || !Array.isArray(data.proposals) || typeof data.brief !== 'string') {
    throw new Error('Resposta da Cowila AI inválida ou desatualizada.');
  }
  return data;
}
