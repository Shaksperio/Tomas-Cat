import { test } from 'node:test';
import assert from 'node:assert/strict';
import { OpeningMissionRuntime, type OpeningMissionStorage } from './openingMissionRuntime.ts';
import type { OpeningEvent } from './openingFlow.ts';

class MemoryStorage implements OpeningMissionStorage {
  values = new Map<string, string>();
  failWrites = false;
  getItem(key: string) { return this.values.get(key) ?? null; }
  setItem(key: string, value: string) {
    if (this.failWrites) throw new Error('storage unavailable');
    this.values.set(key, value);
  }
}

const sequence: OpeningEvent[] = [
  { type: 'ship_landed', eventId: 'land', landingSiteId: 'site-001' },
  { type: 'exploration_protocol_started', eventId: 'protocol' },
  { type: 'ship_exited', eventId: 'exit' },
  { type: 'organism_observed', eventId: 'contact', organismId: 'organism-001' },
  { type: 'mapping_completed', eventId: 'scan', scanId: 'scan-001', organismId: 'organism-001' },
  { type: 'form_unlocked', eventId: 'form', formId: 'feline-adaptive' },
  { type: 'exploration_started', eventId: 'free-explore', landingSiteId: 'site-001' },
];

test('runtime persiste cada etapa e retoma a missão após reconstrução', () => {
  const storage = new MemoryStorage();
  const published: string[] = [];
  let runtime = new OpeningMissionRuntime({
    storage,
    onProgress: (progress) => published.push(progress.phase),
  });

  for (const event of sequence.slice(0, 4)) {
    const result = runtime.dispatch(event);
    assert.equal(result.accepted, true, result.reason);
  }
  runtime = new OpeningMissionRuntime({ storage });
  assert.equal(runtime.getProgress().phase, 'mapping_ready');
  for (const event of sequence.slice(4)) {
    const result = runtime.dispatch(event);
    assert.equal(result.accepted, true, result.reason);
  }
  assert.equal(runtime.getProgress().phase, 'exploration_started');
  assert.equal(runtime.getProgress().unlockedFormId, 'feline-adaptive');
  assert.equal(published.length, 4);
});

test('runtime não anuncia avanço quando a gravação falha', () => {
  const storage = new MemoryStorage();
  const runtime = new OpeningMissionRuntime({ storage });
  storage.failWrites = true;
  const result = runtime.dispatch(sequence[0]);
  assert.equal(result.accepted, false);
  assert.equal(runtime.getProgress().phase, 'awaiting_landing');
});

test('evento repetido não dispara callback nem grava progresso duplicado', () => {
  const storage = new MemoryStorage();
  let published = 0;
  const runtime = new OpeningMissionRuntime({
    storage,
    onProgress: () => { published += 1; },
  });
  const first = runtime.dispatch(sequence[0]);
  const duplicate = runtime.dispatch(sequence[0]);
  assert.equal(first.accepted, true);
  assert.equal(duplicate.duplicate, true);
  assert.equal(published, 1);
});

test('snapshot corrompido é reiniciado sem tocar no restante do save', () => {
  const storage = new MemoryStorage();
  storage.values.set('tomas.opening-progress.v2', '{broken');
  storage.values.set('main-save', 'preserve-me');
  const runtime = new OpeningMissionRuntime({ storage });
  assert.equal(runtime.getProgress().phase, 'awaiting_landing');
  assert.equal(storage.getItem('main-save'), 'preserve-me');
});
