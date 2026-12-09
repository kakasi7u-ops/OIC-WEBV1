export type RoomSceneId = 'sofa' | 'console' | 'bed';

export type WallToneId = 'plaster' | 'sandstone' | 'forest';

export interface RoomSceneSpec {
  id: RoomSceneId;
  label: string;
  furnitureName: string;
  furnitureWidthCm: number;
  furnitureHeightCm: number;
  wallWidthCm: number;
  wallHeightCm: number;
  /** Default vertical center of artwork above floor in cm */
  artworkCenterYCm: number;
}

export const ROOM_SCENES: readonly RoomSceneSpec[] = [
  {
    id: 'sofa',
    label: 'Sofa wall',
    furnitureName: 'sofa',
    furnitureWidthCm: 200,
    furnitureHeightCm: 80,
    wallWidthCm: 340,
    wallHeightCm: 260,
    artworkCenterYCm: 156,
  },
  {
    id: 'console',
    label: 'Console wall',
    furnitureName: 'console',
    furnitureWidthCm: 120,
    furnitureHeightCm: 82,
    wallWidthCm: 260,
    wallHeightCm: 260,
    artworkCenterYCm: 158,
  },
  {
    id: 'bed',
    label: 'Bed wall',
    furnitureName: 'bed',
    furnitureWidthCm: 160,
    furnitureHeightCm: 104,
    wallWidthCm: 320,
    wallHeightCm: 260,
    artworkCenterYCm: 168,
  },
] as const;

export interface WallToneSpec {
  id: WallToneId;
  label: string;
  wallClass: string;
  swatchClass: string;
  darkSurface: boolean;
}

export const WALL_TONES: readonly WallToneSpec[] = [
  {
    id: 'plaster',
    label: 'Warm plaster',
    wallClass: 'bg-paper',
    swatchClass: 'bg-paper border border-hairline-strong',
    darkSurface: false,
  },
  {
    id: 'sandstone',
    label: 'Sandstone',
    wallClass: 'bg-paper-deep',
    swatchClass: 'bg-paper-deep border border-hairline-strong',
    darkSurface: false,
  },
  {
    id: 'forest',
    label: 'Heritage green',
    wallClass: 'bg-forest',
    swatchClass: 'bg-forest border border-forest',
    darkSurface: true,
  },
] as const;

export interface RoomPlacement {
  scene: RoomSceneSpec;
  /** Artwork width as % of total scene wall width */
  widthPct: number;
  /** Artwork height as % of total scene wall height */
  heightPct: number;
  /** Furniture width as % of total scene wall width */
  furnitureWidthPct: number;
  /** Artwork vertical center measured from top of wall in % */
  centerTopPct: number;
  /** Ratio of artwork width to reference furniture width (e.g. 0.5 = half as wide as sofa) */
  widthRatioToFurniture: number;
  /** Maximum horizontal offset from wall center in % of wall width */
  maxOffsetPct: number;
}

export function getRoomScene(sceneId: RoomSceneId): RoomSceneSpec {
  return ROOM_SCENES.find((s) => s.id === sceneId) ?? ROOM_SCENES[0];
}

/**
 * Computes true-to-scale placement percentages for an artwork on a given room wall.
 * Never distorts artwork aspect ratio; scales strictly from dimensionsCm against
 * the scene's real-world wall and furniture dimensions in cm.
 */
export function computeRoomPlacement(
  dimensionsCm: { width: number; height: number },
  sceneId: RoomSceneId
): RoomPlacement {
  const scene = getRoomScene(sceneId);
  const safeWidth = Math.max(10, dimensionsCm.width);
  const safeHeight = Math.max(10, dimensionsCm.height);

  const widthPct = (safeWidth / scene.wallWidthCm) * 100;
  const heightPct = (safeHeight / scene.wallHeightCm) * 100;
  const furnitureWidthPct = (scene.furnitureWidthCm / scene.wallWidthCm) * 100;

  // Keep artwork comfortably above the furniture top with at least 14 cm clearance
  const minCenterYCm = scene.furnitureHeightCm + 14 + safeHeight / 2;
  const maxCenterYCm = scene.wallHeightCm - 12 - safeHeight / 2;
  const clampedCenterYCm = Math.min(
    Math.max(scene.artworkCenterYCm, minCenterYCm),
    Math.max(minCenterYCm, maxCenterYCm)
  );
  const centerTopPct = ((scene.wallHeightCm - clampedCenterYCm) / scene.wallHeightCm) * 100;

  // Allow dragging horizontally while keeping the painting inside wall margins (4% margin each side)
  const maxOffsetPct = Math.max(0, 50 - widthPct / 2 - 4);

  return {
    scene,
    widthPct,
    heightPct,
    furnitureWidthPct,
    centerTopPct,
    widthRatioToFurniture: safeWidth / scene.furnitureWidthCm,
    maxOffsetPct,
  };
}

/**
 * Applies magnetic snap-to-centre along the wall and clamps within wall bounds.
 */
export function applyCenterSnap(
  rawOffsetPct: number,
  maxOffsetPct: number,
  snapThresholdPct = 2.5
): { offsetPct: number; snapped: boolean } {
  const clamped = Math.max(-maxOffsetPct, Math.min(maxOffsetPct, rawOffsetPct));
  if (Math.abs(clamped) <= snapThresholdPct) {
    return { offsetPct: 0, snapped: true };
  }
  return { offsetPct: clamped, snapped: false };
}
