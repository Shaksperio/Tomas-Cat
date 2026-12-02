import assert from 'node:assert/strict';
import test from 'node:test';
import {
  classifyGraphicsTier,
  isSoftwareGraphicsRenderer,
  resolveGraphicsProfile,
  shouldEnableAntialiasing,
  type GraphicsCapabilities,
} from './cng';

const capable: GraphicsCapabilities = {
  webgl: true,
  webgl2: true,
  softwareRenderer: false,
  maxTextureSize: 16384,
  maxSamples: 4,
  deviceMemoryGiB: 8,
  hardwareConcurrency: 8,
  devicePixelRatio: 2,
  isMobile: false,
  prefersReducedMotion: false,
};

test('software and missing WebGL always select compatibility', () => {
  assert.equal(classifyGraphicsTier({ ...capable, softwareRenderer: true }), 'compatibility');
  assert.equal(classifyGraphicsTier({ ...capable, webgl: false }), 'compatibility');
  assert.equal(classifyGraphicsTier({ ...capable, webgl2: false }), 'compatibility');
});

test('capable hardware can use the enhanced tier', () => {
  assert.equal(classifyGraphicsTier(capable), 'enhanced');
  assert.equal(resolveGraphicsProfile('auto', capable).activeTier, 'enhanced');
});

test('limited hardware remains on conventional compatibility profile', () => {
  const limited = { ...capable, webgl2: false, deviceMemoryGiB: 2, hardwareConcurrency: 2 };
  const profile = resolveGraphicsProfile('auto', limited);
  assert.equal(profile.activeTier, 'compatibility');
  assert.equal(profile.shadows, false);
  assert.equal(profile.postProcessing, false);
  assert.equal(profile.renderScale, 0.8);
});

test('manual enhanced request cannot bypass hardware safety floor', () => {
  const profile = resolveGraphicsProfile('enhanced', { ...capable, hardwareConcurrency: 2 });
  assert.equal(profile.activeTier, 'compatibility');
  assert.ok(profile.fallbackReason);
});

test('balanced request degrades safely on compatibility-only hardware', () => {
  const profile = resolveGraphicsProfile('balanced', { ...capable, webgl2: false });
  assert.equal(profile.activeTier, 'compatibility');
  assert.ok(profile.fallbackReason);
});

test('compatibility preference always selects conventional profile', () => {
  const profile = resolveGraphicsProfile('compatibility', capable);
  assert.equal(profile.activeTier, 'compatibility');
  assert.equal(profile.antialias, false);
});

test('software renderer detection recognizes common browser fallback renderers', () => {
  assert.equal(isSoftwareGraphicsRenderer('Google SwiftShader'), true);
  assert.equal(isSoftwareGraphicsRenderer('llvmpipe (LLVM 18.1)'), true);
  assert.equal(isSoftwareGraphicsRenderer('Adreno (TM) 740'), false);
});

test('antialiasing follows tier, WebGL2 multisample support, and DPR safety cap', () => {
  const enhanced = resolveGraphicsProfile('auto', capable);
  assert.equal(shouldEnableAntialiasing(enhanced, capable, 1), true);
  assert.equal(shouldEnableAntialiasing(enhanced, { ...capable, maxSamples: 0 }, 1), false);
  assert.equal(shouldEnableAntialiasing(enhanced, { ...capable, webgl2: false }, 1), false);
  assert.equal(shouldEnableAntialiasing(enhanced, capable, 2), false);

  const balanced = resolveGraphicsProfile('balanced', { ...capable, hardwareConcurrency: 4 });
  assert.equal(shouldEnableAntialiasing(balanced, capable, 1), false);
});
