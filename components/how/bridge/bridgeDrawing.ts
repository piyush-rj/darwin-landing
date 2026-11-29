import type { Drawing } from "@/components/redesign/sketch/sketch";
import { seededRandom } from "@/lib/seededRandom";

import { drawBluff, drawFarHeadland, drawFarShore, drawSky, drawWater } from "./bridgeLandscape";
import { FAR_SIDE, FAR_TOWER, NEAR_SIDE, NEAR_TOWER } from "./bridgeSpace";
import { drawCable, drawDeck, drawSuspenders } from "./bridgeSpan";
import { drawLeg, drawPier, drawStruts, FAR_TOWER_LOOK, NEAR_TOWER_LOOK } from "./bridgeTower";

function drawBridge(): Drawing[] {
    const random = seededRandom(8101);
    return [
        ...drawSky(random),
        ...drawFarShore(random),
        ...drawWater(random),
        ...drawPier(FAR_TOWER, FAR_TOWER_LOOK, random),
        ...drawLeg(FAR_TOWER, FAR_SIDE, FAR_TOWER_LOOK, random),
        ...drawStruts(FAR_TOWER, FAR_TOWER_LOOK, random),
        ...drawLeg(FAR_TOWER, NEAR_SIDE, FAR_TOWER_LOOK, random),
        ...drawSuspenders(FAR_SIDE, "soft", random),
        ...drawCable(FAR_SIDE, "line", random),
        ...drawPier(NEAR_TOWER, NEAR_TOWER_LOOK, random),
        ...drawLeg(NEAR_TOWER, FAR_SIDE, NEAR_TOWER_LOOK, random),
        ...drawStruts(NEAR_TOWER, NEAR_TOWER_LOOK, random),
        ...drawDeck(random),
        ...drawFarHeadland(random),
        ...drawSuspenders(NEAR_SIDE, "line", random),
        ...drawCable(NEAR_SIDE, "ink", random),
        ...drawLeg(NEAR_TOWER, NEAR_SIDE, NEAR_TOWER_LOOK, random),
        ...drawBluff(random),
    ];
}

export const BRIDGE_DRAWING = drawBridge();
