import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyOpeningEvent, createOpeningProgress } from './openingFlow.js';
import {
  OPENING_PROGRESS_SCHEMA_VERSION,
  restoreOpeningProgress,
  serializeOpeningProgress,
} from './openingProgressStore.js';

function completeOpening() {
  let progress = createOpeningProgress();
  const events = [
    { type: 'ship_landed', eventId: 'e1', landingSiteId: 'landing-01' },
    { type: 'exploration_protocol_started', eventId: 'e2' },
    { type: 'ship_exited', eventId: 'e3' },
    { type: 'organism_observed', eventId: 'e4', organismId: 'native-cat-01' },
    { type: 'mapping_completed', eventId: 'e5', scanId: 'scan-01', organismId: 'native-cat-01' },
    { type: 'form_unlocked', eventId: 'e6', formId: 'felino-adaptado' },
    { type: 'exploration_started', eventId: 'e7', landingSiteId: 'landing-01' },
  ] as const;
  for (const event of events) {
    const result = applyOpeningEvent(progress, event);
    assert.equal(result.accepted, true, result.reason);
    progress = result.progress;
  }
  return progress;
}

test('serializa e restaura o progresso sem perder eventos idempotentes', () => {
  const original = completeOpening();
  const restored = restoreOpeningProgress(serializeOpeningProgress(original));
  assert.equal(restored.ok, true);
  if (!restored.ok) return;
  assert.deepEqual(restored.progress, original);
  const duplicate = applyOpeningEvent(restored.progress, {
    type: 'ship_landed', eventId: 'e1', landingSiteId: 'landing-01',
  });
  assert.equal(duplicate.accepted, true);
  assert.equal(duplicate.duplicate, true);
});

test('rejeita JSON inválido e versões desconhecidas', () => {
  assert.equal(restoreOpeningProgress('{').ok, false);
  assert.deepEqual(
    restoreOpeningProgress(JSON.stringify({ schemaVersion: OPENING_PROGRESS_SCHEMA_VERSION + 1, progress: {} })),
    { ok: false, reason: 'Versão de snapshot não suportada.' },
  );
});

test('rejeita fase que não corresponde aos pré-requisitos salvos', () => {
  const impossible = {
    schemaVersion: OPENING_PROGRESS_SCHEMA_VERSION,
    progress: { ...createOpeningProgress(), phase: 'exploration_started' },
  };
  assert.equal(restoreOpeningProgress(JSON.stringify(impossible)).ok, false);
});

test('rejeita IDs de evento duplicados e perda da identidade nativa', () => {
  const valid = completeOpening();
  const duplicateEvents = { ...valid, eventIds: [...valid.eventIds, valid.eventIds[0]] };
  const lostIdentity = { ...valid, preservesNativeIdentity: false };
  assert.equal(
    restoreOpeningProgress(JSON.stringify({ schemaVersion: OPENING_PROGRESS_SCHEMA_VERSION, progress: duplicateEvents })).ok,
    false,
  );
  assert.equal(
    restoreOpeningProgress(JSON.stringify({ schemaVersion: OPENING_PROGRESS_SCHEMA_VERSION, progress: lostIdentity })).ok,
    false,
  );
});

test('restaura um fluxo em que o combate opcional foi perdido sem bloquear o mapeamento', () => {
  let progress = createOpeningProgress();
  const events = [
    { type: 'ship_landed', eventId: 'a1', landingSiteId: 'landing-01' },
    { type: 'exploration_protocol_started', eventId: 'a2' },
    { type: 'ship_exited', eventId: 'a3' },
    { type: 'organism_observed', eventId: 'a4', organismId: 'native-01' },
    { type: 'combat_started', eventId: 'a5', combatId: 'combat-01' },
    { type: 'combat_lost', eventId: 'a6', combatId: 'combat-01' },
  ] as const;
  for (const event of events) progress = applyOpeningEvent(progress, event).progress;
  const restored = restoreOpeningProgress(serializeOpeningProgress(progress));
  assert.equal(restored.ok, true);
  if (restored.ok) {
    assert.equal(restored.progress.phase, 'mapping_ready');
    assert.equal(restored.progress.combatOutcome, 'lost');
    assert.equal(restored.progress.scanId, null);
  }
});
