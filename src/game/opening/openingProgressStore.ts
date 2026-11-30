import type { OpeningProgress, OpeningPhase } from './openingFlow.js';

export const OPENING_PROGRESS_SCHEMA_VERSION = 1 as const;

export interface OpeningProgressSnapshot {
  schemaVersion: typeof OPENING_PROGRESS_SCHEMA_VERSION;
  progress: OpeningProgress;
}

export type OpeningProgressRestoreResult =
  | { ok: true; progress: OpeningProgress }
  | { ok: false; reason: string };

const phases: readonly OpeningPhase[] = [
  'awaiting_landing',
  'awaiting_first_contact',
  'combat_ready',
  'combat_in_progress',
  'mapping_ready',
  'form_unlock_ready',
  'exploration_ready',
  'exploration_started',
];

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isNullableId(value: unknown): value is string | null {
  return value === null || isNonEmptyString(value);
}

/** Serializa apenas o estado do fluxo; não grava nem substitui o save principal. */
export function serializeOpeningProgress(progress: OpeningProgress): string {
  const snapshot: OpeningProgressSnapshot = {
    schemaVersion: OPENING_PROGRESS_SCHEMA_VERSION,
    progress: {
      ...progress,
      eventIds: [...progress.eventIds],
    },
  };
  return JSON.stringify(snapshot);
}

/**
 * Restaura um snapshot validado. Dados desconhecidos, versões futuras e estados
 * estruturalmente impossíveis são rejeitados sem produzir progresso parcial.
 */
export function restoreOpeningProgress(raw: string): OpeningProgressRestoreResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, reason: 'Snapshot não contém JSON válido.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, reason: 'Snapshot precisa ser um objeto.' };
  }

  const snapshot = parsed as Record<string, unknown>;
  if (snapshot.schemaVersion !== OPENING_PROGRESS_SCHEMA_VERSION) {
    return { ok: false, reason: 'Versão de snapshot não suportada.' };
  }
  if (!snapshot.progress || typeof snapshot.progress !== 'object') {
    return { ok: false, reason: 'Snapshot não contém progresso.' };
  }

  const value = snapshot.progress as Record<string, unknown>;
  if (!phases.includes(value.phase as OpeningPhase)) {
    return { ok: false, reason: 'Fase de abertura desconhecida.' };
  }
  if (
    !isNullableId(value.landingSiteId) ||
    !isNullableId(value.nativeOrganismId) ||
    !isNullableId(value.combatId) ||
    !isNullableId(value.scanId) ||
    !isNullableId(value.unlockedFormId)
  ) {
    return { ok: false, reason: 'O snapshot contém identificadores inválidos.' };
  }
  if (value.combatOutcome !== null && value.combatOutcome !== 'won' && value.combatOutcome !== 'lost') {
    return { ok: false, reason: 'Resultado de combate inválido.' };
  }
  if (value.preservesNativeIdentity !== true) {
    return { ok: false, reason: 'O snapshot viola a preservação da identidade do organismo nativo.' };
  }
  if (!Array.isArray(value.eventIds) || !value.eventIds.every(isNonEmptyString)) {
    return { ok: false, reason: 'Lista de eventos inválida.' };
  }
  if (new Set(value.eventIds).size !== value.eventIds.length) {
    return { ok: false, reason: 'O snapshot contém IDs de evento duplicados.' };
  }

  const phase = value.phase as OpeningPhase;
  const hasLanding = isNonEmptyString(value.landingSiteId);
  const hasOrganism = isNonEmptyString(value.nativeOrganismId);
  const hasCombat = isNonEmptyString(value.combatId);
  const hasScan = isNonEmptyString(value.scanId);
  const hasForm = isNonEmptyString(value.unlockedFormId);
  const outcome = value.combatOutcome;

  const validForPhase: Record<OpeningPhase, boolean> = {
    awaiting_landing: !hasLanding && !hasOrganism && !hasCombat && !hasScan && !hasForm,
    awaiting_first_contact: hasLanding && !hasOrganism && !hasScan && !hasForm,
    combat_ready: hasLanding && hasOrganism && !hasScan && !hasForm,
    combat_in_progress: hasLanding && hasOrganism && hasCombat && outcome === null && !hasScan && !hasForm,
    mapping_ready: hasLanding && hasOrganism && hasCombat && outcome === 'won' && !hasScan && !hasForm,
    form_unlock_ready: hasLanding && hasOrganism && hasCombat && outcome === 'won' && hasScan && !hasForm,
    exploration_ready: hasLanding && hasOrganism && hasCombat && outcome === 'won' && hasScan && hasForm,
    exploration_started: hasLanding && hasOrganism && hasCombat && outcome === 'won' && hasScan && hasForm,
  };
  if (!validForPhase[phase]) {
    return { ok: false, reason: 'O estado salvo não corresponde à fase declarada.' };
  }

  const progress: OpeningProgress = {
    phase,
    landingSiteId: value.landingSiteId as string | null,
    nativeOrganismId: value.nativeOrganismId as string | null,
    combatId: value.combatId as string | null,
    scanId: value.scanId as string | null,
    unlockedFormId: value.unlockedFormId as string | null,
    combatOutcome: outcome as OpeningProgress['combatOutcome'],
    preservesNativeIdentity: true,
    eventIds: [...value.eventIds] as string[],
  };
  return { ok: true, progress };
}
