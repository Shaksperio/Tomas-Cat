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

test('nextInt rejeita a cauda incompleta do espaço de 64 bits antes de aplicar módulo', () => {
  const random = new ProceduralRandom(SEED);
  const samples = [(1n << 64n) - 1n, 1n];
  let calls = 0;
  (random as unknown as { nextUint64: () => bigint }).nextUint64 = () => {
    calls += 1;
    const sample = samples.shift();
    if (sample === undefined) throw new Error('amostras determinísticas esgotadas');
    return sample;
  };

  // Para span=3, 2^64 mod 3 = 1; o maior uint64 está na cauda rejeitada.
  assert.equal(random.nextInt(10, 13), 11);
  assert.equal(calls, 2);
});

test('mantém vetor de compatibilidade para o stream derivado terrain', () => {
  const random = new ProceduralRandom(SEED).fork('terrain');
  assert.deepEqual(
    Array.from({ length: 4 }, () => random.nextUint64().toString(16).padStart(16, '0')),
    [
      'fb9d19ae7966c7bb',
      '7e334569dbb5bacc',
      'a9e2d0bff482f109',
      '9efd20e8309baf35',
    ],
  );
});
