import assert from 'node:assert/strict';
import test from 'node:test';
import {
  type CosmicIdentity,
  createCosmicGenerationDescriptor,
  createCosmicIdentity,
} from './cosmologyIdentity';

test('constrói a hierarquia universo → galáxia → sistema → estrela → planeta → lua', () => {
  const universe = createCosmicIdentity('universe', 'u-001');
  const galaxy = createCosmicIdentity('galaxy', 'g-001', universe);
  const system = createCosmicIdentity('system', 's-001', galaxy);
  const star = createCosmicIdentity('star', 'primary', system);
  const planet = createCosmicIdentity('planet', 'p-001', star);
  const moon = createCosmicIdentity('moon', 'm-001', planet);

  assert.equal(universe.id, 'mundo-virtual:v1/universe/u-001');
  assert.equal(galaxy.parentId, universe.id);
  assert.equal(system.parentId, galaxy.id);
  assert.equal(star.parentId, system.id);
  assert.equal(planet.parentId, star.id);
  assert.equal(moon.parentId, planet.id);
  assert.ok(moon.id.startsWith(`${planet.id}/moon/`));
});

test('IDs são estáveis, hierárquicos e independentes da versão do gerador', () => {
  const universe = createCosmicIdentity('universe', 'u-001');
  const galaxy = createCosmicIdentity('galaxy', 'g-001', universe);

  assert.equal(
    createCosmicIdentity('galaxy', 'g-001', universe).id,
    galaxy.id,
  );
  assert.notEqual(createCosmicIdentity('galaxy', 'g-002', universe).id, galaxy.id);
  assert.notEqual(
    createCosmicIdentity('galaxy', 'g-001', createCosmicIdentity('universe', 'u-002')).id,
    galaxy.id,
  );
});

test('valida a relação pai-filho e impede universos com pai', () => {
  const universe = createCosmicIdentity('universe', 'u-001');
  const galaxy = createCosmicIdentity('galaxy', 'g-001', universe);

  assert.throws(() => createCosmicIdentity('universe', 'u-002', universe), /raiz/);
  assert.throws(() => createCosmicIdentity('galaxy', 'g-002'), /parent/);
  assert.throws(() => createCosmicIdentity('planet', 'p-001', galaxy), /star/);
});

test('rejeita segmentos e versões não canônicos', () => {
  assert.throws(() => createCosmicIdentity('universe', '../escape'), /slot/);
  assert.throws(() => createCosmicIdentity('universe', 'Universo'), /slot/);
  assert.throws(() => createCosmicIdentity('universe', 'a'.repeat(65)), /slot/);

  const universe = createCosmicIdentity('universe', 'u-001');
  assert.throws(() => createCosmicGenerationDescriptor(universe, '1.0/unsafe'), /generatorVersion/);
});

test('seed é reproduzível, tem 128 bits e muda com a versão do gerador', () => {
  const universe = createCosmicIdentity('universe', 'u-001');
  const first = createCosmicGenerationDescriptor(universe, '1.0.0');
  const repeated = createCosmicGenerationDescriptor(universe, '1.0.0');
  const upgraded = createCosmicGenerationDescriptor(universe, '1.1.0');

  assert.match(first.seed, /^[0-9a-f]{32}$/);
  assert.equal(first.seed, repeated.seed);
  assert.notEqual(first.seed, upgraded.seed);
  assert.equal(first.identity.id, upgraded.identity.id);
});


test('rejeita identidades-pai forjadas ou internamente inconsistentes', () => {
  const forgedId = {
    kind: 'universe',
    slot: 'u-001',
    id: 'mundo-virtual:v1/universe/u-other',
  } as CosmicIdentity;
  const forgedParentId = {
    kind: 'universe',
    slot: 'u-001',
    id: 'mundo-virtual:v1/universe/u-001',
    parentId: 'mundo-virtual:v1/universe/u-other',
  } as CosmicIdentity;

  assert.throws(() => createCosmicIdentity('galaxy', 'g-001', forgedId), /parent/);
  assert.throws(() => createCosmicIdentity('galaxy', 'g-001', forgedParentId), /parent/);
});

test('descritor de geração rejeita identidade forjada', () => {
  const forged = {
    kind: 'universe',
    slot: 'u-001',
    id: 'mundo-virtual:v1/universe/u-other',
  } as CosmicIdentity;

  assert.throws(() => createCosmicGenerationDescriptor(forged, '1.0.0'), /identity/);
});
