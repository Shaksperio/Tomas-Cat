import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyOpeningEvent, createOpeningProgress, type OpeningEvent } from './openingFlow.ts';

const apply = (state: ReturnType<typeof createOpeningProgress>, event: OpeningEvent) =>
  applyOpeningEvent(state, event);

const reachFirstContact = () => {
  let state = createOpeningProgress();
  const events: OpeningEvent[] = [
    { type: 'ship_landed', eventId: 'e1', landingSiteId: 'landing-alpha' },
    { type: 'exploration_protocol_started', eventId: 'e2' },
    { type: 'ship_exited', eventId: 'e3' },
    { type: 'organism_observed', eventId: 'e4', organismId: 'native-cat-01' },
  ];
  for (const event of events) {
    const result = apply(state, event);
    assert.equal(result.accepted, true, result.reason);
    state = result.progress;
  }
  return state;
};

test('ciclo principal completo: pouso, protocolo, saída, contato, mapeamento e forma sem combate obrigatório', () => {
  let state = reachFirstContact();
  assert.equal(state.phase, 'mapping_ready');
  const events: OpeningEvent[] = [
    { type: 'mapping_completed', eventId: 'e5', scanId: 'scan-01', organismId: 'native-cat-01' },
    { type: 'form_unlocked', eventId: 'e6', formId: 'feline-adaptive' },
    { type: 'exploration_started', eventId: 'e7', landingSiteId: 'landing-alpha' },
  ];
  for (const event of events) {
    const result = apply(state, event);
    assert.equal(result.accepted, true, result.reason);
    state = result.progress;
  }
  assert.equal(state.phase, 'exploration_started');
  assert.equal(state.landingSiteId, 'landing-alpha');
  assert.equal(state.unlockedFormId, 'feline-adaptive');
  assert.equal(state.preservesNativeIdentity, true);
});

test('Cowila precisa iniciar o protocolo antes de Tomas sair da nave', () => {
  const landed = apply(createOpeningProgress(), {
    type: 'ship_landed', eventId: 'land', landingSiteId: 'site',
  }).progress;
  assert.equal(apply(landed, { type: 'ship_exited', eventId: 'exit' }).accepted, false);
  const protocol = apply(landed, { type: 'exploration_protocol_started', eventId: 'protocol' });
  assert.equal(protocol.accepted, true);
  assert.equal(apply(protocol.progress, { type: 'ship_exited', eventId: 'exit' }).accepted, true);
});

test('mapeamento prematuro e desbloqueio sem mapeamento são rejeitados', () => {
  let state = createOpeningProgress();
  const premature = apply(state, {
    type: 'mapping_completed', eventId: 'scan-early', scanId: 'scan', organismId: 'cat',
  });
  assert.equal(premature.accepted, false);
  state = reachFirstContact();
  const unlock = apply(state, { type: 'form_unlocked', eventId: 'unlock-early', formId: 'cat-form' });
  assert.equal(unlock.accepted, false);
});

test('combate é opcional; se iniciado, vitória ou derrota devolve o fluxo ao mapeamento', () => {
  let state = reachFirstContact();
  const started = apply(state, { type: 'combat_started', eventId: 'fight-start', combatId: 'fight-1' });
  assert.equal(started.accepted, true);
  const lost = apply(started.progress, { type: 'combat_lost', eventId: 'fight-end', combatId: 'fight-1' });
  assert.equal(lost.accepted, true);
  assert.equal(lost.progress.phase, 'mapping_ready');
  assert.equal(lost.progress.combatOutcome, 'lost');
  assert.equal(apply(lost.progress, {
    type: 'mapping_completed', eventId: 'scan-after-loss', scanId: 'scan', organismId: 'native-cat-01',
  }).accepted, true);
});

test('resultado de outro combate e mapeamento de outro organismo são rejeitados', () => {
  const state = reachFirstContact();
  const started = apply(state, { type: 'combat_started', eventId: 'fight-start', combatId: 'fight-1' });
  assert.equal(apply(started.progress, { type: 'combat_won', eventId: 'bad-result', combatId: 'other-fight' }).accepted, false);
  const won = apply(started.progress, { type: 'combat_won', eventId: 'good-result', combatId: 'fight-1' });
  assert.equal(won.accepted, true);
  assert.equal(apply(won.progress, {
    type: 'mapping_completed', eventId: 'wrong-organism', scanId: 'scan', organismId: 'other-cat',
  }).accepted, false);
});

test('eventos repetidos são idempotentes e IDs vazios não avançam o fluxo', () => {
  const initial = createOpeningProgress();
  assert.equal(apply(initial, { type: 'ship_landed', eventId: '', landingSiteId: 'site' }).accepted, false);
  const landed = apply(initial, { type: 'ship_landed', eventId: 'land-1', landingSiteId: 'site' });
  const duplicate = apply(landed.progress, { type: 'ship_landed', eventId: 'land-1', landingSiteId: 'site' });
  assert.equal(duplicate.accepted, true);
  assert.equal(duplicate.duplicate, true);
  assert.equal(duplicate.progress, landed.progress);
});
