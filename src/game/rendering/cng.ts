export type CngMode = 'auto' | 'enhanced' | 'balanced' | 'compatibility';
export type GraphicsTier = 'enhanced' | 'balanced' | 'compatibility';

export interface GraphicsCapabilities {
  webgl: boolean;
  webgl2: boolean;
  softwareRenderer: boolean;
  maxTextureSize: number;
  maxSamples: number;
  deviceMemoryGiB?: number;
  hardwareConcurrency: number;
  devicePixelRatio: number;
  isMobile: boolean;
  prefersReducedMotion: boolean;
}

export interface GraphicsProfile {
  requestedMode: CngMode;
  activeTier: GraphicsTier;
  fallbackReason: string | null;
  pixelRatioCap: number;
  renderScale: number;
  antialias: boolean;
  shadows: boolean;
  atmosphericEffects: 'full' | 'reduced' | 'minimal';
  foliageDensity: number;
  postProcessing: boolean;
}

const SOFTWARE_RENDERER_PATTERN = /swiftshader|llvmpipe|softpipe|software rasterizer|microsoft basic render/i;

export function isSoftwareGraphicsRenderer(rendererName: string): boolean {
  return SOFTWARE_RENDERER_PATTERN.test(rendererName);
}

export function classifyGraphicsTier(capabilities: GraphicsCapabilities): GraphicsTier {
  if (!capabilities.webgl || capabilities.softwareRenderer) return 'compatibility';
  if (!capabilities.webgl2) return 'compatibility';

  const memoryKnown = typeof capabilities.deviceMemoryGiB === 'number' && capabilities.deviceMemoryGiB > 0;
  const enoughMemoryForEnhanced = !memoryKnown || capabilities.deviceMemoryGiB! >= 6;
  const enoughCoresForEnhanced = capabilities.hardwareConcurrency >= 6;
  const enoughTextureCapacity = capabilities.maxTextureSize >= 8192;

  if (enoughMemoryForEnhanced && enoughCoresForEnhanced && enoughTextureCapacity) return 'enhanced';

  const enoughMemoryForBalanced = !memoryKnown || capabilities.deviceMemoryGiB! >= 3;
  if (enoughMemoryForBalanced && capabilities.hardwareConcurrency >= 4 && capabilities.maxTextureSize >= 4096) {
    return 'balanced';
  }

  return 'compatibility';
}

function profileForTier(requestedMode: CngMode, tier: GraphicsTier, fallbackReason: string | null): GraphicsProfile {
  if (tier === 'enhanced') {
    return {
      requestedMode,
      activeTier: tier,
      fallbackReason,
      pixelRatioCap: 1.5,
      renderScale: 1,
      antialias: true,
      shadows: true,
      atmosphericEffects: 'full',
      foliageDensity: 1,
      postProcessing: true,
    };
  }

  if (tier === 'balanced') {
    return {
      requestedMode,
      activeTier: tier,
      fallbackReason,
      pixelRatioCap: 1.2,
      renderScale: 0.9,
      antialias: false,
      shadows: true,
      atmosphericEffects: 'reduced',
      foliageDensity: 0.75,
      postProcessing: false,
    };
  }

  return {
    requestedMode,
    activeTier: 'compatibility',
    fallbackReason,
    pixelRatioCap: 1,
    renderScale: 0.8,
    antialias: false,
    shadows: false,
    atmosphericEffects: 'minimal',
    foliageDensity: 0.5,
    postProcessing: false,
  };
}

/**
 * Resolve a user preference against measured device capabilities.
 * Manual quality requests never bypass the compatibility safety floor.
 */
export function resolveGraphicsProfile(
  mode: CngMode,
  capabilities: GraphicsCapabilities,
): GraphicsProfile {
  const detectedTier = classifyGraphicsTier(capabilities);

  if (mode === 'compatibility') return profileForTier(mode, 'compatibility', null);
  if (mode === 'auto') return profileForTier(mode, detectedTier, null);

  if (mode === 'enhanced') {
    if (detectedTier !== 'enhanced') {
      return profileForTier(mode, detectedTier, 'Este dispositivo não atingiu os requisitos mínimos para a qualidade aprimorada.');
    }
    return profileForTier(mode, 'enhanced', null);
  }

  if (detectedTier === 'compatibility') {
    return profileForTier(mode, 'compatibility', 'O dispositivo ficará no modo Compatibilidade para preservar a estabilidade.');
  }
  return profileForTier(mode, 'balanced', null);
}

/**
 * Enable MSAA only when the selected tier requests it and the detected WebGL2
 * context reports multisample support. High device-pixel ratios keep the
 * existing performance safeguard.
 */
export function shouldEnableAntialiasing(
  profile: GraphicsProfile,
  capabilities: GraphicsCapabilities,
  devicePixelRatio: number,
): boolean {
  return profile.antialias
    && capabilities.webgl2
    && capabilities.maxSamples > 0
    && devicePixelRatio <= 1.5;
}

/** Collects browser/GPU facts only; it does not create or replace the game renderer. */
export function readBrowserGraphicsCapabilities(): GraphicsCapabilities {
  if (typeof window === 'undefined' || typeof document === 'undefined' || typeof navigator === 'undefined') {
    return {
      webgl: false,
      webgl2: false,
      softwareRenderer: true,
      maxTextureSize: 0,
      maxSamples: 0,
      hardwareConcurrency: 1,
      devicePixelRatio: 1,
      isMobile: false,
      prefersReducedMotion: true,
    };
  }

  let webgl = false;
  let webgl2 = false;
  let softwareRenderer = false;
  let maxTextureSize = 0;
  let maxSamples = 0;

  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    if (context) {
      webgl = true;
      webgl2 = typeof WebGL2RenderingContext !== 'undefined' && context instanceof WebGL2RenderingContext;
      maxTextureSize = context.getParameter(context.MAX_TEXTURE_SIZE) as number;
      if (webgl2) maxSamples = context.getParameter((context as WebGL2RenderingContext).MAX_SAMPLES) as number;

      const debugInfo = context.getExtension('WEBGL_debug_renderer_info');
      const rendererParameter = debugInfo
        ? debugInfo.UNMASKED_RENDERER_WEBGL
        : context.RENDERER;
      softwareRenderer = isSoftwareGraphicsRenderer(String(context.getParameter(rendererParameter)));
      context.getExtension('WEBGL_lose_context')?.loseContext();
    }
  } catch {
    webgl = false;
    webgl2 = false;
    softwareRenderer = true;
  }

  const extendedNavigator = navigator as Navigator & { deviceMemory?: number };
  const coarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const smallViewport = Math.min(window.innerWidth, window.innerHeight) < 800;

  return {
    webgl,
    webgl2,
    softwareRenderer,
    maxTextureSize,
    maxSamples,
    ...(typeof extendedNavigator.deviceMemory === 'number'
      ? { deviceMemoryGiB: extendedNavigator.deviceMemory }
      : {}),
    hardwareConcurrency: Math.max(1, navigator.hardwareConcurrency || 1),
    devicePixelRatio: Math.max(1, window.devicePixelRatio || 1),
    isMobile: coarsePointer && smallViewport,
    prefersReducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
  };
}
