import assert from 'node:assert/strict';
import test from 'node:test';
import {
  applyCenterSnap,
  computeRoomPlacement,
  ROOM_SCENES,
} from './roomScale.ts';

test('ROOM_SCENES define exact real-world furniture widths (200cm, 120cm, 160cm)', () => {
  const byId = Object.fromEntries(ROOM_SCENES.map((s) => [s.id, s]));
  assert.equal(byId.sofa.furnitureWidthCm, 200);
  assert.equal(byId.console.furnitureWidthCm, 120);
  assert.equal(byId.bed.furnitureWidthCm, 160);
});

test('computeRoomPlacement calculates true proportional scale relative to reference furniture', () => {
  const sofaPlacement = computeRoomPlacement({ width: 100, height: 60 }, 'sofa');
  assert.equal(sofaPlacement.widthRatioToFurniture, 0.5);
  assert.ok(
    Math.abs(
      sofaPlacement.widthPct / sofaPlacement.furnitureWidthPct - 0.5
    ) < 1e-9
  );

  const consolePlacement = computeRoomPlacement(
    { width: 120, height: 60 },
    'console'
  );
  assert.equal(consolePlacement.widthRatioToFurniture, 1);
  assert.ok(
    Math.abs(
      consolePlacement.widthPct - consolePlacement.furnitureWidthPct
    ) < 1e-9
  );

  const bedPlacement = computeRoomPlacement({ width: 80, height: 80 }, 'bed');
  assert.equal(bedPlacement.widthRatioToFurniture, 0.5);
});

test('applyCenterSnap snaps cleanly to 0 within threshold and clamps within wall bounds', () => {
  assert.deepEqual(applyCenterSnap(1.8, 30), { offsetPct: 0, snapped: true });
  assert.deepEqual(applyCenterSnap(-2.4, 30), { offsetPct: 0, snapped: true });
  assert.deepEqual(applyCenterSnap(12, 30), { offsetPct: 12, snapped: false });
  assert.deepEqual(applyCenterSnap(45, 30), { offsetPct: 30, snapped: false });
  assert.deepEqual(applyCenterSnap(-50, 30), {
    offsetPct: -30,
    snapped: false,
  });
});
