import assert from 'node:assert/strict';
import test from 'node:test';
import { ProceduralRandom } from './proceduralRandom';

const SEED = '0123456789abcdeffedcba9876543210';

test('reproduz exatamente a sequência para a mesma seed', () => {
  const first = new ProceduralRandom(SEED);
  const second = new ProceduralRandom(SEED);
  assert.deepEqual(
    Array.from({ length: 8 }, () => first.nextUint64()),
    Array.from({ length: 8 }, () => second.nextUint64()),
  );
});

test('mantém vetor de compatibilidade xorshift128+ para a seed de referência', () => {
  const random = new ProceduralRandom(SEED);
  assert.deepEqual(
    Array.from({ length: 8 }, () => random.nextUint64().toString(16).padStart(16, '0')),
    [
      '4b182deded661907',
      '4b182e0a46eba587',
      '1738ed21d98fb1ac',
      'd54368ca3c0b083e',
      '4f26ffe82abc47ca',
      '928165d1d312c746',
      '5743ea3b764df651',
      'cb30e3f045ff2491',
    ],
  );
});

test('normaliza hexadecimal em maiúsculas e rejeita seeds inválidas', () => {
  assert.equal(new ProceduralRandom(SEED.toUpperCase()).seed, SEED);
  assert.throws(() => new ProceduralRandom('abc'), /32 caracteres/);
  assert.throws(() => new ProceduralRandom('0'.repeat(32)), /zero/);
});

test('float pertence ao intervalo fechado à esquerda [0, 1)', () => {
  const random = new ProceduralRandom(SEED);
  for (let index = 0; index < 1000; index += 1) {
    const value = random.nextFloat();
    assert.ok(value >= 0 && value < 1);
  }
});

test('inteiros respeitam limites inclusivo/exclusivo e suportam negativos', () => {
  const random = new ProceduralRandom(SEED);
  for (let index = 0; index < 2000; index += 1) {
    const value = random.nextInt(-17, 23);
    assert.ok(Number.isInteger(value));
    assert.ok(value >= -17 && value < 23);
  }
  assert.throws(() => random.nextInt(2, 2), /maior/);
  assert.throws(() => random.nextInt(0.5, 3), /inteiros seguros/);
  assert.throws(() => random.nextInt(0, Number.MAX_SAFE_INTEGER + 1), /inteiros seguros/);
});

test('fork cria streams estáveis e independentes por domínio', () => {
  const rootA = new ProceduralRandom(SEED);
  const rootB = new ProceduralRandom(SEED);
  const terrainA = rootA.fork('terrain');
  const terrainB = rootB.fork('terrain');
  const climate = rootB.fork('climate');

  assert.deepEqual(
    Array.from({ length: 16 }, () => terrainA.nextUint64()),
    Array.from({ length: 16 }, () => terrainB.nextUint64()),
  );
  assert.notEqual(terrainB.nextUint64(), climate.nextUint64());
  assert.equal(rootA.nextUint64(), rootB.nextUint64());
  assert.throws(() => rootA.fork('../terrain'), /label/);
});

test('fork não depende do consumo anterior do fluxo pai', () => {
  const first = new ProceduralRandom(SEED);
  const second = new ProceduralRandom(SEED);
  first.nextUint64();
  first.nextUint64();
  assert.equal(first.fork('flora').nextUint64(), second.fork('flora').nextUint64());
});
