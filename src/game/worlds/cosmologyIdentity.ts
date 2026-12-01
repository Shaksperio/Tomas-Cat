/**
 * Identidade estável para endereçar conteúdo cosmológico procedural.
 *
 * Este módulo não gera corpos celestes, coordenadas físicas ou eventos MCR.
 * Ele apenas define IDs hierárquicos e seeds reproduzíveis para uma versão
 * explícita do futuro gerador.
 */

export const COSMIC_NODE_KINDS = [
  'universe',
  'galaxy',
  'system',
  'star',
  'planet',
  'moon',
] as const;

export type CosmicNodeKind = (typeof COSMIC_NODE_KINDS)[number];

export interface CosmicIdentity {
  readonly kind: CosmicNodeKind;
  /** Endereço lógico permanente; não depende da versão do gerador. */
  readonly id: string;
  readonly slot: string;
  readonly parentId?: string;
}

export interface CosmicGenerationDescriptor {
  readonly identity: CosmicIdentity;
  readonly generatorVersion: string;
  /** Seed hexadecimal de 128 bits, derivada do ID e da versão do gerador. */
  readonly seed: string;
}

const EXPECTED_PARENT: Readonly<Record<CosmicNodeKind, CosmicNodeKind | null>> = {
  universe: null,
  galaxy: 'universe',
  system: 'galaxy',
  star: 'system',
  planet: 'star',
  moon: 'planet',
};

const ID_NAMESPACE = 'mundo-virtual:v1';

function isValidCosmicIdentity(value: CosmicIdentity): boolean {
  if (!value || typeof value !== 'object' || !COSMIC_NODE_KINDS.includes(value.kind)) {
    return false;
  }

  try {
    validateSegment(value.slot, 'slot', 64);
  } catch {
    return false;
  }

  if (typeof value.id !== 'string') return false;

  const parts = value.id.split('/');
  if (parts[0] !== ID_NAMESPACE || parts.length < 3 || parts.length > 13 || parts.length % 2 !== 1) {
    return false;
  }

  const depth = (parts.length - 1) / 2;
  if (depth !== COSMIC_NODE_KINDS.indexOf(value.kind) + 1) return false;

  for (let index = 0; index < depth; index += 1) {
    if (parts[1 + index * 2] !== COSMIC_NODE_KINDS[index]) return false;
    try {
      validateSegment(parts[2 + index * 2], 'slot', 64);
    } catch {
      return false;
    }
  }

  const expectedId = parts.slice(0, -2).concat(value.kind, value.slot).join('/');
  if (value.id !== expectedId || parts[parts.length - 1] !== value.slot) return false;

  const expectedParentId = depth === 1 ? undefined : parts.slice(0, -2).join('/');
  return value.parentId === expectedParentId;
}

/**
 * Segmentos ASCII canônicos evitam diferenças de normalização Unicode,
 * locale ou codificação entre navegador, Node e plataformas.
 */
function validateSegment(value: string, label: string, maxLength: number): string {
  if (
    typeof value !== 'string'
    || value.length === 0
    || value.length > maxLength
    || !/^[a-z0-9][a-z0-9._-]*$/.test(value)
  ) {
    throw new TypeError(
      `${label} deve conter 1-${maxLength} caracteres ASCII minúsculos: letras, números, ponto, hífen ou sublinhado; deve começar por letra ou número.`,
    );
  }
  return value;
}

export function createCosmicIdentity(
  kind: CosmicNodeKind,
  slot: string,
  parent?: CosmicIdentity,
): CosmicIdentity {
  if (!COSMIC_NODE_KINDS.includes(kind)) {
    throw new TypeError(`Tipo cosmológico inválido: ${String(kind)}`);
  }

  const expectedParent = EXPECTED_PARENT[kind];
  const canonicalSlot = validateSegment(slot, 'slot', 64);

  if (expectedParent === null) {
    if (parent !== undefined) {
      throw new TypeError('Um universo é raiz e não pode receber parent.');
    }
    return {
      kind,
      slot: canonicalSlot,
      id: `${ID_NAMESPACE}/universe/${canonicalSlot}`,
    };
  }

  if (!parent || !isValidCosmicIdentity(parent) || parent.kind !== expectedParent) {
    throw new TypeError(`${kind} exige um parent do tipo ${expectedParent}.`);
  }

  return {
    kind,
    slot: canonicalSlot,
    parentId: parent.id,
    id: `${parent.id}/${kind}/${canonicalSlot}`,
  };
}

/** FNV-1a 128-bit sobre uma entrada ASCII canônica. */
function hash128(value: string): string {
  let hash = 0x6c62272e07bb014262b821756295c58dn;
  const prime = 0x0000000001000000000000000000013bn;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= BigInt(value.charCodeAt(index));
    hash = BigInt.asUintN(128, hash * prime);
  }
  return hash.toString(16).padStart(32, '0');
}

export function createCosmicGenerationDescriptor(
  identity: CosmicIdentity,
  generatorVersion: string,
): CosmicGenerationDescriptor {
  const version = validateSegment(generatorVersion, 'generatorVersion', 32);
  if (!isValidCosmicIdentity(identity)) {
    throw new TypeError('identity cosmológica inválida.');
  }

  const seedInput = `${ID_NAMESPACE}|seed|${version}|${identity.id}`;
  return {
    identity,
    generatorVersion: version,
    seed: hash128(seedInput),
  };
}
