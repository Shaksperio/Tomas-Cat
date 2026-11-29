import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createPlanetSurfaceGeometry,
  PLANET_GENERATOR_VERSION,
  samplePlanetSurface,
} from './planetTerrain';

test('mesma seed e direção reproduzem exatamente a amostra planetária', () => {
  const first = samplePlanetSurface('tomas-planet-001', { x: 1, y: 2, z: -3 });
  const second = samplePlanetSurface('tomas-planet-001', { x: 1, y: 2, z: -3 });
  assert.deepEqual(first, second);
  assert.ok(Math.abs(Math.hypot(first.direction.x, first.direction.y, first.direction.z) - 1) < 1e-12);
});

test('seeds diferentes produzem relevos distintos', () => {
  const first = samplePlanetSurface('planet-alpha', { x: 0.4, y: 0.7, z: 0.2 });
  const second = samplePlanetSurface('planet-beta', { x: 0.4, y: 0.7, z: 0.2 });
  assert.notEqual(first.elevation, second.elevation);
});

test('classificação ambiental permanece dentro dos limites e retorna bioma conhecido', () => {
  const sample = samplePlanetSurface('biome-check', { x: 0, y: 1, z: 0 });
  assert.ok(sample.temperature >= 0 && sample.temperature <= 1);
  assert.ok(sample.moisture >= 0 && sample.moisture <= 1);
  assert.ok(sample.normalizedElevation >= -1 && sample.normalizedElevation <= 1);
  assert.ok([
    'ocean', 'polar', 'tundra', 'temperate', 'lush', 'arid', 'highland',
  ].includes(sample.biome));
});

test('geometria esférica tem vértices deslocados, cores e metadados versionados', () => {
  const geometry = createPlanetSurfaceGeometry('planet-001', {
    radius: 40,
    elevationScale: 5,
    segments: 24,
    rings: 12,
  });
  const positions = geometry.getAttribute('position');
  const colors = geometry.getAttribute('color');
  assert.ok(positions.count > 0);
  assert.equal(colors.count, positions.count);
  assert.equal(geometry.userData.planetSeed, 'planet-001');
  assert.equal(geometry.userData.generatorVersion, PLANET_GENERATOR_VERSION);
  assert.ok(geometry.boundingSphere);
  let hasRelief = false;
  for (let index = 0; index < positions.count; index += 1) {
    const radius = Math.hypot(positions.getX(index), positions.getY(index), positions.getZ(index));
    if (Math.abs(radius - 40) > 0.01) hasRelief = true;
  }
  assert.ok(hasRelief);
  geometry.dispose();
});

test('geometrias da mesma seed são idênticas e seeds diferentes divergem', () => {
  const options = { radius: 30, segments: 16, rings: 8 };
  const first = createPlanetSurfaceGeometry('same-seed', options);
  const repeated = createPlanetSurfaceGeometry('same-seed', options);
  const other = createPlanetSurfaceGeometry('other-seed', options);
  assert.deepEqual(
    Array.from(first.getAttribute('position').array),
    Array.from(repeated.getAttribute('position').array),
  );
  assert.notDeepEqual(
    Array.from(first.getAttribute('position').array),
    Array.from(other.getAttribute('position').array),
  );
  first.dispose();
  repeated.dispose();
  other.dispose();
});

test('rejeita seeds, direções e parâmetros inválidos', () => {
  assert.throws(() => samplePlanetSurface(' ', { x: 1, y: 0, z: 0 }), /seed/);
  assert.throws(() => samplePlanetSurface('seed', { x: 0, y: 0, z: 0 }), /zero/);
  assert.throws(() => samplePlanetSurface('seed', { x: Number.NaN, y: 0, z: 0 }), /finite/);
  assert.throws(() => createPlanetSurfaceGeometry('seed', { radius: 0 }), /radius/);
  assert.throws(() => createPlanetSurfaceGeometry('seed', { segments: 4 }), /segments/);
});
