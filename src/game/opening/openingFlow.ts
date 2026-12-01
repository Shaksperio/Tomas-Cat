/**
 * Fluxo determinístico da primeira chegada de Tomas ao planeta.
 *
 * O ciclo principal não depende de combate: observar e mapear um organismo
 * são ações de exploração. O combate é uma atividade opcional após o contato.
 * A integração com navegação, scanner, formas e save ocorre por adaptadores.
 */

export type OpeningPhase =
  | 'awaiting_landing'
  | 'awaiting_protocol'
  | 'awaiting_ship_exit'
  | 'awaiting_first_contact'
  | 'mapping_ready'
  | 'combat_in_progress'
  | 'form_unlock_ready'
  | 'exploration_ready'
  | 'exploration_started';

export interface OpeningProgress {
  phase: OpeningPhase;
  landingSiteId: string | null;
  nativeOrganismId: string | null;
  combatId: string | null;
  scanId: string | null;
  unlockedFormId: string | null;
  combatOutcome: 'won' | 'lost' | null;
  /** A forma de Tomas não recebe consciência, memória ou identidade do nativo. */
  preservesNativeIdentity: true;
  eventIds: string[];
}

export type OpeningEvent =
  | { type: 'ship_landed'; eventId: string; landingSiteId: string }
  | { type: 'exploration_protocol_started'; eventId: string }
  | { type: 'ship_exited'; eventId: string }
  | { type: 'organism_observed'; eventId: string; organismId: string }
  | { type: 'combat_started'; eventId: string; combatId: string }
  | { type: 'combat_won'; eventId: string; combatId: string }
  | { type: 'combat_lost'; eventId: string; combatId: string }
  | { type: 'mapping_completed'; eventId: string; scanId: string; organismId: string }
  | { type: 'form_unlocked'; eventId: string; formId: string }
  | { type: 'exploration_started'; eventId: string; landingSiteId: string };

export interface OpeningTransition {
  accepted: boolean;
  duplicate: boolean;
  reason?: string;
  progress: OpeningProgress;
}

const cleanId = (value: string): string => value.trim();

export function createOpeningProgress(): OpeningProgress {
  return {
    phase: 'awaiting_landing',
    landingSiteId: null,
    nativeOrganismId: null,
    combatId: null,
    scanId: null,
    unlockedFormId: null,
    combatOutcome: null,
    preservesNativeIdentity: true,
    eventIds: [],
  };
}

function reject(progress: OpeningProgress, reason: string): OpeningTransition {
  return { accepted: false, duplicate: false, reason, progress };
}

/** Aplica um evento uma única vez; eventos repetidos não duplicam progresso. */
export function applyOpeningEvent(
  current: OpeningProgress,
  event: OpeningEvent,
): OpeningTransition {
  const eventId = cleanId(event.eventId);
  if (!eventId) return reject(current, 'O evento precisa de um ID estável.');
  if (current.eventIds.includes(eventId)) {
    return { accepted: true, duplicate: true, progress: current };
  }

  const next: OpeningProgress = { ...current, eventIds: [...current.eventIds, eventId] };
  const id = (value: string): string | null => cleanId(value) || null;

  switch (event.type) {
    case 'ship_landed': {
      const landingSiteId = id(event.landingSiteId);
      if (current.phase !== 'awaiting_landing') return reject(current, 'A nave já registrou o pouso.');
      if (!landingSiteId) return reject(current, 'O local de pouso precisa de um ID.');
      next.phase = 'awaiting_protocol';
      next.landingSiteId = landingSiteId;
      break;
    }
    case 'exploration_protocol_started':
      if (current.phase !== 'awaiting_protocol') return reject(current, 'O protocolo exige o pouso confirmado.');
      next.phase = 'awaiting_ship_exit';
      break;
    case 'ship_exited':
      if (current.phase !== 'awaiting_ship_exit') return reject(current, 'Tomas só pode sair após o protocolo da Cowila.');
      next.phase = 'awaiting_first_contact';
      break;
    case 'organism_observed': {
      const organismId = id(event.organismId);
      if (current.phase !== 'awaiting_first_contact') return reject(current, 'O primeiro contato exige que Tomas saia da nave.');
      if (!organismId) return reject(current, 'O organismo precisa de um ID.');
      next.phase = 'mapping_ready';
      next.nativeOrganismId = organismId;
      break;
    }
    case 'combat_started': {
      const combatId = id(event.combatId);
      if (current.phase !== 'mapping_ready') return reject(current, 'O combate opcional exige um organismo observado.');
      if (!combatId) return reject(current, 'O combate precisa de um ID.');
      next.phase = 'combat_in_progress';
      next.combatId = combatId;
      next.combatOutcome = null;
      break;
    }
    case 'combat_won':
    case 'combat_lost': {
      if (current.phase !== 'combat_in_progress' || event.combatId !== current.combatId) {
        return reject(current, 'O resultado precisa corresponder ao combate em andamento.');
      }
      next.combatOutcome = event.type === 'combat_won' ? 'won' : 'lost';
      next.phase = 'mapping_ready';
      break;
    }
    case 'mapping_completed': {
      const scanId = id(event.scanId);
      if (current.phase !== 'mapping_ready') return reject(current, 'O mapeamento exige o primeiro contato e a disponibilidade do scanner.');
      if (!scanId || event.organismId !== current.nativeOrganismId) {
        return reject(current, 'O mapeamento precisa identificar o organismo encontrado.');
      }
      next.phase = 'form_unlock_ready';
      next.scanId = scanId;
      break;
    }
    case 'form_unlocked': {
      const formId = id(event.formId);
      if (current.phase !== 'form_unlock_ready' || !current.scanId) {
        return reject(current, 'A forma só pode ser desbloqueada após concluir o mapeamento.');
      }
      if (!formId) return reject(current, 'A forma desbloqueada precisa de um ID.');
      next.phase = 'exploration_ready';
      next.unlockedFormId = formId;
      break;
    }
    case 'exploration_started':
      if (current.phase !== 'exploration_ready' || !current.unlockedFormId) {
        return reject(current, 'A exploração livre começa após o desbloqueio da forma.');
      }
      if (event.landingSiteId !== current.landingSiteId) {
        return reject(current, 'A exploração inicial deve partir do local do pouso.');
      }
      next.phase = 'exploration_started';
      break;
  }

  return { accepted: true, duplicate: false, progress: next };
}
