import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { unwrapRing, WorldMap } from './world-map';

/** Just enough DOM to size a 360 × 180 canvas: one pixel per degree on the world view. */
function makeMap(): WorldMap {
  const container = { append: () => {}, getBoundingClientRect: () => ({ width: 360 }) };
  const canvas = { style: {}, parentElement: container, getContext: () => ({ setTransform: () => {} }) };
  vi.stubGlobal('document', { createElement: () => canvas });
  vi.stubGlobal('window', { devicePixelRatio: 1 });
  return new WorldMap(container as unknown as HTMLElement);
}

describe('WorldMap.project', () => {
  let map: WorldMap;
  beforeEach(() => {
    map = makeMap();
  });
  afterEach(() => vi.unstubAllGlobals());

  it('keeps both hemispheres on the canvas in the world view', () => {
    expect(map.project({ lon: -122, lat: 38 }).x).toBeCloseTo(58);
    expect(map.project({ lon: 140, lat: 36 }).x).toBeCloseTo(320);
    expect(map.project({ lon: -180, lat: 0 }).x).toBe(0);
    expect(map.project({ lon: 180, lat: 0 }).x).toBe(360);
  });

  it('unwraps points across the date line', () => {
    map.setView({ west: 170, east: 190, south: -5, north: 5 });
    expect(map.project({ lon: -175, lat: 0 }).x).toBeCloseTo(270);
    expect(map.project({ lon: 175, lat: 0 }).x).toBeCloseTo(90);
  });
});

describe('unwrapRing', () => {
  it('does not jump across the date line', () => {
    const ring = [[178, 66], [180, 67], [-179, 67], [-179, 66], [178, 66]];
    expect(unwrapRing(ring).map(([lon]) => lon)).toEqual([178, 180, 181, 181, 178]);
  });

  it('closes a ring that goes round the world along the pole', () => {
    const ring = [[-180, -84], [-60, -75], [60, -70], [180, -84]];
    expect(unwrapRing(ring).slice(-2)).toEqual([[180, -90], [-180, -90]]);
  });
});
