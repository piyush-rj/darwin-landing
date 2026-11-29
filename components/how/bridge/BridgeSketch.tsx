import Sketch from "@/components/redesign/sketch/SketchLayer";

import { BRIDGE_DRAWING } from "./bridgeDrawing";
import { SCENE_HEIGHT, SCENE_WIDTH } from "./bridgeSpace";

export default function BridgeSketch() {
    return (
        <svg viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`} aria-hidden className="size-full">
            <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                <Sketch drawings={BRIDGE_DRAWING} />
            </g>
        </svg>
    );
}
