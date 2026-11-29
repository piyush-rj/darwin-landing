import { lines } from "@/components/redesign/sketch/shape";
import { between, type Drawing, hatch, type Point } from "@/components/redesign/sketch/sketch";
import { seededRandom } from "@/lib/seededRandom";

export const BUNCH_WIDTH = 130;
export const BUNCH_HEIGHT = 80;

export type StrokeBunch = { left: string; top: string; drawing: Drawing[] };

const BUNCH_SPOTS: [left: string, top: string][] = [
    ["74%", "11%"],
    ["56%", "25%"],
    ["-9%", "33%"],
    ["88%", "44%"],
    ["-10%", "66%"],
    ["90%", "72%"],
    ["28%", "91%"],
    ["68%", "89%"],
];

function drawBunches(): StrokeBunch[] {
    const random = seededRandom(7611);
    return BUNCH_SPOTS.map(([left, top]) => {
        const width = between(random, 60, 112);
        const height = between(random, 30, 62);
        const lean = between(random, -16, 16);
        const patch: Point[] = [
            [10, 8],
            [10 + width, 8 + lean * 0.3],
            [10 + width + lean * 0.5, 8 + height],
            [10 + lean * 0.5, 8 + height - lean * 0.3],
        ];
        return {
            left,
            top,
            drawing: [
                lines(
                    "shade",
                    hatch(patch, random, {
                        angle: between(random, 0, 180),
                        spacing: between(random, 4.5, 7),
                        gap: 0.12,
                        trim: 6,
                        bend: 1.3,
                    }),
                ),
            ],
        };
    });
}

export const STROKE_BUNCHES = drawBunches();
