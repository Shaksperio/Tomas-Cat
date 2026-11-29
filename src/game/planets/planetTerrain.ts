import * as THREE from 'three';

export const PLANET_GENERATOR_VERSION = 1;

export type PlanetBiome =
  | 'ocean'
  | 'polar'
  | 'tundra'
  | 'temperate'
  | 'lush'
  | 'arid'
  | 'highland';

export interface PlanetDirection {
  x: number;
  y: number;
  z: number;
}

export interface PlanetGenerationOptions {
  /** Base radius in world units. */
  radius?: number;
  /** Maximum terrain displacement in world units. */
  elevationScale?: number;
  /** Waterline as a fraction of elevationScale, normally between -1 and 1. */
  waterLevel?: number;
  /** Longitudinal and latitudinal mesh resolution. */
  segments?: number;
  rings?: number;
}

export interface PlanetSurfaceSample {
  direction: PlanetDirection;
  elevation: number;
  normalizedElevation: number;
  temperature: number;
  moisture: number;
  biome: PlanetBiome;
}

const DEFAULTS: Required<PlanetGenerationOptions> = {
  radius: 100,
  elevationScale: 12,
  waterLevel: -0.2,
  segments: 96,
  rings: 64,
};

const BIOME_COLORS: Record<PlanetBiome, THREE.Color> = {
  ocean: new THREE.Color(0x174d70),
  polar: new THREE.Color(0xd7e5e8),
  tundra: new THREE.Color(0x9ba99a),
  temperate: new THREE.Color(0x78966b),
  lush: new THREE.Color(0x347d58),
  arid: new THREE.Color(0xb58b55),
  highland: new THREE.Color(0x777b80),
};

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function hashLattice(seed: number, x: number, y: number, z: number): number {
  let hash = seed >>> 0;
  hash ^= Math.imul(x, 374761393);
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  hash ^= Math.imul(y, 668265263);
  hash = Math.imul(hash ^ (hash >>> 15), 2246822519);
  hash ^= Math.imul(z, 1442695041);
  hash = Math.imul(hash ^ (hash >>> 16), 3266489917);
  return (hash >>> 0) / 0xffffffff;
}

function smooth(value: number): number {
  return value * value * (3 - 2 * value);
}

function interpolate(a: number, b: number, amount: number): number {
  return a + (b - a) * amount;
}

/** Deterministic 3D value noise in [-1, 1], independent of runtime/global RNG. */
function valueNoise3D(seed: number, x: number, y: number, z: number): number {
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const z0 = Math.floor(z);
  const tx = smooth(x - x0);
  const ty = smooth(y - y0);
  const tz = smooth(z - z0);

  const c000 = hashLattice(seed, x0, y0, z0);
  const c100 = hashLattice(seed, x0 + 1, y0, z0);
  const c010 = hashLattice(seed, x0, y0 + 1, z0);
  const c110 = hashLattice(seed, x0 + 1, y0 + 1, z0);
  const c001 = hashLattice(seed, x0, y0, z0 + 1);
  const c101 = hashLattice(seed, x0 + 1, y0, z0 + 1);
  const c011 = hashLattice(seed, x0, y0 + 1, z0 + 1);
  const c111 = hashLattice(seed, x0 + 1, y0 + 1, z0 + 1);

  const z0Value = interpolate(
    interpolate(c000, c100, tx),
    interpolate(c010, c110, tx),
    ty,
  );
  const z1Value = interpolate(
    interpolate(c001, c101, tx),
    interpolate(c011, c111, tx),
    ty,
  );
  return (interpolate(z0Value, z1Value, tz) * 2) - 1;
}

function normalizeDirection(direction: PlanetDirection): PlanetDirection {
  if (![direction.x, direction.y, direction.z].every(Number.isFinite)) {
    throw new Error('Planet direction must contain finite coordinates');
  }
  const length = Math.hypot(direction.x, direction.y, direction.z);
  if (length < 1e-9) throw new Error('Planet direction cannot be zero');
  return { x: direction.x / length, y: direction.y / length, z: direction.z / length };
}

function resolveOptions(options: PlanetGenerationOptions): Required<PlanetGenerationOptions> {
  const resolved = { ...DEFAULTS, ...options };
  if (!Number.isFinite(resolved.radius) || resolved.radius <= 0) {
    throw new Error('Planet radius must be a positive finite number');
  }
  if (!Number.isFinite(resolved.elevationScale) || resolved.elevationScale < 0) {
    throw new Error('Planet elevation scale must be a non-negative finite number');
  }
  if (!Number.isFinite(resolved.waterLevel) || resolved.waterLevel < -1 || resolved.waterLevel > 1) {
    throw new Error('Planet water level must be between -1 and 1');
  }
  if (!Number.isInteger(resolved.segments) || resolved.segments < 8 || resolved.segments > 512) {
    throw new Error('Planet segments must be an integer between 8 and 512');
  }
  if (!Number.isInteger(resolved.rings) || resolved.rings < 4 || resolved.rings > 256) {
    throw new Error('Planet rings must be an integer between 4 and 256');
  }
  return resolved;
}

function classifyBiome(
  normalizedElevation: number,
  temperature: number,
  moisture: number,
  waterLevel: number,
): PlanetBiome {
  if (normalizedElevation < waterLevel) return 'ocean';
  if (normalizedElevation > 0.58) return 'highland';
  if (temperature < 0.16) return 'polar';
  if (temperature < 0.32) return 'tundra';
  if (moisture > 0.62 && temperature > 0.3) return 'lush';
  if (moisture < 0.28 && temperature > 0.48) return 'arid';
  return 'temperate';
}

/**
 * Samples a point on a spherical planet. The same seed, generator version,
 * direction and options always produce the same result.
 */
export function samplePlanetSurface(
  seed: string,
  direction: PlanetDirection,
  options: PlanetGenerationOptions = {},
): PlanetSurfaceSample {
  if (!seed.trim()) throw new Error('Planet seed cannot be empty');
  const config = resolveOptions(options);
  const unit = normalizeDirection(direction);
  const seedHash = hashString(seed);

  const continent = valueNoise3D(seedHash ^ 0x9e3779b9, unit.x * 2.15, unit.y * 2.15, unit.z * 2.15);
  const regional = valueNoise3D(seedHash ^ 0x85ebca6b, unit.x * 5.4, unit.y * 5.4, unit.z * 5.4);
  const detail = valueNoise3D(seedHash ^ 0xc2b2ae35, unit.x * 13.2, unit.y * 13.2, unit.z * 13.2);
  const ridgeNoise = valueNoise3D(seedHash ^ 0x27d4eb2f, unit.x * 8.1, unit.y * 8.1, unit.z * 8.1);
  const ridges = 1 - Math.abs(ridgeNoise);

  const normalizedElevation = THREE.MathUtils.clamp(
    continent * 0.52 + regional * 0.23 + detail * 0.12 + (ridges - 0.5) * 0.13,
    -1,
    1,
  );
  const elevation = normalizedElevation * config.elevationScale;
  const climateNoise = valueNoise3D(seedHash ^ 0x165667b1, unit.x * 3.1, unit.y * 3.1, unit.z * 3.1);
  const temperature = THREE.MathUtils.clamp(0.88 - Math.abs(unit.y) * 0.78 + climateNoise * 0.16, 0, 1);
  const moistureNoise = valueNoise3D(seedHash ^ 0xd3a2646c, unit.x * 4.7, unit.y * 4.7, unit.z * 4.7);
  const moisture = THREE.MathUtils.clamp((moistureNoise + 1) * 0.5, 0, 1);
  const biome = classifyBiome(
    normalizedElevation,
    temperature,
    moisture,
    config.waterLevel,
  );

  return {
    direction: unit,
    elevation,
    normalizedElevation,
    temperature,
    moisture,
    biome,
  };
}

/**
 * Creates a low-cost spherical surface mesh with vertex colors.
 * This is geometry only: scene lighting, oceans, atmosphere, collision,
 * chunk streaming and gameplay integration belong to later tasks.
 */
export function createPlanetSurfaceGeometry(
  seed: string,
  options: PlanetGenerationOptions = {},
): THREE.BufferGeometry {
  const config = resolveOptions(options);
  if (!seed.trim()) throw new Error('Planet seed cannot be empty');

  const geometry = new THREE.SphereGeometry(
    config.radius,
    config.segments,
    config.rings,
  );
  const positions = geometry.getAttribute('position');
  const colors = new Float32Array(positions.count * 3);

  for (let index = 0; index < positions.count; index += 1) {
    const sample = samplePlanetSurface(
      seed,
      {
        x: positions.getX(index) / config.radius,
        y: positions.getY(index) / config.radius,
        z: positions.getZ(index) / config.radius,
      },
      config,
    );
    const pointRadius = config.radius + sample.elevation;
    positions.setXYZ(
      index,
      sample.direction.x * pointRadius,
      sample.direction.y * pointRadius,
      sample.direction.z * pointRadius,
    );

    const color = BIOME_COLORS[sample.biome];
    colors[index * 3] = color.r;
    colors[index * 3 + 1] = color.g;
    colors[index * 3 + 2] = color.b;
  }

  positions.needsUpdate = true;
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  geometry.userData.planetSeed = seed;
  geometry.userData.generatorVersion = PLANET_GENERATOR_VERSION;
  geometry.userData.planetOptions = { ...config };
  return geometry;
}
