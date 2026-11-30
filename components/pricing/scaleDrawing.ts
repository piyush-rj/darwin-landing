import { lines, shape } from "@/components/redesign/sketch/shape";
import {
    between,
    type Drawing,
    ellipse,
    hatch,
    pencilLine,
    type Point,
    type Random,
} from "@/components/redesign/sketch/sketch";
import { seededRandom } from "@/lib/seededRandom";

export const SCENE_WIDTH = 1200;
export const SCENE_HEIGHT = 520;

const GROUND = 468;
const PIVOT: Point = [600, 168];
const BEAM_REACH = 300;
const PAN_RIM = 372;
const PAN_RX = 104;
const PAN_RY = 15;
const PAN_DEPTH = 34;

export const LEFT_PAN: Point = [PIVOT[0] - BEAM_REACH, PAN_RIM];
export const RIGHT_PAN: Point = [PIVOT[0] + BEAM_REACH, PAN_RIM];

const rect = (x0: number, y0: number, x1: number, y1: number): Point[] => [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
];

function rule(a: Point, b: Point, random: Random, tone: "ink" | "line" | "soft" = "soft") {
    return lines(tone, pencilLine([a, b], random, { passes: 1, amplitude: 0.5 }));
}

function chain(from: Point, to: Point, random: Random): Drawing {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const links = Math.round(length / 11);
    const paths: string[] = [];
    for (let link = 0; link < links; link += 1) {
        const start = link / links;
        const end = (link + 0.72) / links;
        paths.push(
            pencilLine(
                [
                    [from[0] + (to[0] - from[0]) * start, from[1] + (to[1] - from[1]) * start],
                    [from[0] + (to[0] - from[0]) * end, from[1] + (to[1] - from[1]) * end],
                ],
                random,
                { passes: 1, amplitude: 0.35, reach: 0 },
            ),
        );
    }
    return lines("line", ...paths);
}

function lowerRim(cx: number, cy: number, rx: number, ry: number, steps = 18): Point[] {
    return Array.from({ length: steps + 1 }, (_, index): Point => {
        const angle = (Math.PI * index) / steps;
        return [cx + Math.cos(angle) * rx, cy + Math.sin(angle) * ry];
    });
}

function pan([cx, cy]: Point, random: Random): Drawing[] {
    const dish: Point[] = [[cx - PAN_RX, cy], ...lowerRim(cx, cy, PAN_RX, PAN_DEPTH)];
    return [
        shape(dish, random, {
            outline: "ink",
            hatches: [{ tone: "hatch", angle: 0, spacing: 4, gap: 0.2, bend: 0.4 }],
        }),
        shape(ellipse(cx, cy, PAN_RX, PAN_RY, 40), random, { outline: "ink", smooth: true }),
        lines(
            "shade",
            hatch(ellipse(cx, cy, PAN_RX - 10, PAN_RY - 4, 30), random, {
                angle: 0,
                spacing: 3,
                gap: 0.1,
                bend: 0.2,
            }),
        ),
    ];
}

function hanger([cx, cy]: Point, random: Random): Drawing[] {
    const hook: Point = [cx, PIVOT[1] + 12];
    return [
        chain(hook, [cx - PAN_RX + 10, cy - 2], random),
        chain(hook, [cx + PAN_RX - 10, cy - 2], random),
        chain(hook, [cx, cy + 4], random),
        shape(ellipse(cx, PIVOT[1] + 4, 7, 7, 16), random, {
            outline: "ink",
            passes: 1,
            smooth: true,
        }),
    ];
}

function issueCard(x: number, y: number, tilt: number, random: Random): Drawing[] {
    const w = 64;
    const h = 44;
    const cos = Math.cos((tilt * Math.PI) / 180);
    const sin = Math.sin((tilt * Math.PI) / 180);
    const turn = ([px, py]: Point): Point => [
        x + (px - x) * cos - (py - y) * sin,
        y + (px - x) * sin + (py - y) * cos,
    ];
    const card = rect(x - w / 2, y - h / 2, x + w / 2, y + h / 2).map(turn);
    const drawings: Drawing[] = [
        shape(card, random, {
            outline: "ink",
            passes: 1,
            grainTone: "grain",
            grainDensity: 0.25,
            grainSize: 3,
        }),
    ];
    for (const [index, dy] of [-10, 0, 10].entries()) {
        const reach = index === 2 ? 26 : 42;
        drawings.push(rule(turn([x - 24, y + dy]), turn([x - 24 + reach, y + dy]), random, "line"));
    }
    drawings.push(
        shape(ellipse(x + 20, y - 12, 4, 4, 12).map(turn), random, {
            outline: "line",
            passes: 1,
            smooth: true,
        }),
    );
    return drawings;
}

function coinStack(x: number, base: number, coins: number, random: Random): Drawing[] {
    const rx = 24;
    const ry = 6.5;
    const height = 8.5;
    const drawings: Drawing[] = [];
    let top = base;
    for (let coin = 0; coin < coins; coin += 1) {
        top -= height;
        const cx = x + between(random, -1, 1);
        const side: Point[] = [
            [cx - rx, top],
            [cx + rx, top],
            ...lowerRim(cx, top + height, rx, ry),
        ];
        drawings.push(
            shape(side, random, {
                outline: "ink",
                passes: 1,
                hatches: [
                    {
                        tone: "hatch",
                        angle: 90,
                        spacing: 2.4,
                        gap: 0.2,
                        region: [
                            [cx + rx * 0.45, top],
                            [cx + rx, top],
                            [cx + rx, top + height],
                            [cx + rx * 0.45, top + height + ry * 0.9],
                        ],
                    },
                ],
            }),
        );
        if (coin === coins - 1) {
            drawings.push(
                shape(ellipse(cx, top, rx, ry, 28), random, {
                    outline: "ink",
                    passes: 1,
                    smooth: true,
                }),
            );
        }
    }
    return drawings;
}

export function drawGround(): Drawing[] {
    const random = seededRandom(6101);
    const drawings: Drawing[] = [];
    drawings.push(
        lines(
            "shade",
            hatch(rect(300, GROUND + 2, 900, GROUND + 14), random, {
                angle: 0,
                spacing: 2.4,
                gap: 0.06,
                bend: 0.2,
            }),
        ),
    );
    drawings.push(rule([180, GROUND], [1020, GROUND], random, "ink"));
    drawings.push(
        shape(rect(498, 432, 702, GROUND), random, {
            outline: "ink",
            grainTone: "grain",
            grainDensity: 0.3,
            grainSize: 4,
        }),
    );
    drawings.push(
        shape(rect(532, 408, 668, 432), random, {
            outline: "ink",
            grainTone: "grain",
            grainDensity: 0.3,
            grainSize: 4,
        }),
    );
    return drawings;
}

export function drawFrame(): Drawing[] {
    const random = seededRandom(6102);
    const drawings: Drawing[] = [];
    drawings.push(
        shape(rect(586, 184, 614, 408), random, {
            outline: "ink",
            hatches: [
                {
                    tone: "hatch",
                    angle: 90,
                    spacing: 3.2,
                    gap: 0.2,
                    region: rect(602, 184, 614, 408),
                },
            ],
        }),
    );
    drawings.push(shape(rect(574, 174, 626, 186), random, { outline: "ink", passes: 1 }));
    drawings.push(
        shape(
            rect(PIVOT[0] - BEAM_REACH, PIVOT[1] - 6, PIVOT[0] + BEAM_REACH, PIVOT[1] + 6),
            random,
            {
                outline: "ink",
                hatches: [{ tone: "hatch", angle: 0, spacing: 3, gap: 0.3 }],
            },
        ),
    );
    for (const side of [-1, 1]) {
        const x = PIVOT[0] + side * BEAM_REACH;
        drawings.push(
            shape(rect(x - 8, PIVOT[1] - 12, x + 8, PIVOT[1] + 12), random, {
                outline: "ink",
                passes: 1,
            }),
        );
    }
    drawings.push(
        shape(ellipse(PIVOT[0], PIVOT[1], 14, 14, 24), random, {
            outline: "ink",
            smooth: true,
            hatches: [{ tone: "dark", angle: 45, spacing: 2.2, gap: 0.1 }],
        }),
    );
    drawings.push(
        shape(ellipse(PIVOT[0], PIVOT[1], 5, 5, 12), random, {
            outline: "ink",
            passes: 1,
            smooth: true,
        }),
    );
    drawings.push(
        lines(
            "ink",
            pencilLine(
                [
                    [PIVOT[0], PIVOT[1] + 14],
                    [PIVOT[0], PIVOT[1] + 70],
                ],
                random,
                { passes: 2, amplitude: 0.5 },
            ),
        ),
    );
    drawings.push(
        shape(
            [
                [PIVOT[0] - 7, PIVOT[1] + 70],
                [PIVOT[0] + 7, PIVOT[1] + 70],
                [PIVOT[0], PIVOT[1] + 84],
            ],
            random,
            {
                outline: "ink",
                passes: 1,
                hatches: [{ tone: "dark", angle: 45, spacing: 1.8, gap: 0 }],
            },
        ),
    );
    for (const dx of [-26, 0, 26]) {
        drawings.push(
            rule(
                [PIVOT[0] + dx, PIVOT[1] + 92],
                [PIVOT[0] + dx, PIVOT[1] + 102],
                random,
                dx === 0 ? "ink" : "line",
            ),
        );
    }
    drawings.push(
        rule([PIVOT[0] - 34, PIVOT[1] + 102], [PIVOT[0] + 34, PIVOT[1] + 102], random, "line"),
    );
    return drawings;
}

export function drawLeftPan(): Drawing[] {
    const random = seededRandom(6103);
    const [cx, cy] = LEFT_PAN;
    return [
        ...hanger(LEFT_PAN, random),
        ...pan(LEFT_PAN, random),
        ...issueCard(cx - 30, cy - 26, -8, random),
        ...issueCard(cx + 28, cy - 30, 6, random),
        ...issueCard(cx - 4, cy - 66, -3, random),
    ];
}

export function drawRightPan(): Drawing[] {
    const random = seededRandom(6104);
    const [cx, cy] = RIGHT_PAN;
    return [
        ...hanger(RIGHT_PAN, random),
        ...pan(RIGHT_PAN, random),
        ...coinStack(cx - 46, cy - 2, 6, random),
        ...coinStack(cx + 8, cy - 4, 9, random),
        ...coinStack(cx + 58, cy - 2, 4, random),
    ];
}
