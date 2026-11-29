import type { Point } from "@/components/redesign/sketch/sketch";

export const SCENE_WIDTH = 1400;
export const SCENE_HEIGHT = 600;

export const HORIZON = 300;
export const WATER_LEVEL = -0.42;
export const NEAR_TOWER = 0;
export const FAR_TOWER = 1;
export const NEAR_SIDE = 1;
export const FAR_SIDE = 0;

const VANISHING_X = 105;
const NEAR_DECK: Point = [1090, 420];
const ROAD_WIDTH_PX = -112;
const TOWER_RISE_PX = 320;
const FORESHORTENING = 2;
const NEAR_SIDE_SCALE = 1.14;

export function depthScale(along: number) {
    return 1 / (1 + FORESHORTENING * along);
}

export function place(along: number, height: number, side: number): Point {
    const scale = depthScale(along);
    const x = VANISHING_X + (NEAR_DECK[0] + side * ROAD_WIDTH_PX - VANISHING_X) * scale;
    const farSideY = HORIZON + (NEAR_DECK[1] - HORIZON) * scale - height * TOWER_RISE_PX * scale;
    const y = HORIZON + (farSideY - HORIZON) * (1 + side * (NEAR_SIDE_SCALE - 1));
    return [x, y];
}

export function steps(from: number, to: number, size: number) {
    const count = Math.round((to - from) / size);
    return Array.from({ length: count + 1 }, (_, index) => from + index * size);
}
