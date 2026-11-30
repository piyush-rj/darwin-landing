import { lines, shape } from "@/components/redesign/sketch/shape";
import {
    between,
    type Drawing,
    ellipse,
    hatch,
    pencilLine,
    type Point,
    type Random,
    toPath,
} from "@/components/redesign/sketch/sketch";
import { seededRandom } from "@/lib/seededRandom";

export const FIGURE_WIDTH = 600;
export const FIGURE_HEIGHT = 720;

const RADIANS = Math.PI / 180;

const rect = (x0: number, y0: number, x1: number, y1: number): Point[] => [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
];

function rotated(points: Point[], degrees: number, cx: number, cy: number): Point[] {
    const cos = Math.cos(degrees * RADIANS);
    const sin = Math.sin(degrees * RADIANS);
    return points.map(([x, y]): Point => [
        cx + (x - cx) * cos - (y - cy) * sin,
        cy + (x - cx) * sin + (y - cy) * cos,
    ]);
}

function rule(a: Point, b: Point, random: Random, tone: "ink" | "line" | "soft" = "soft") {
    return lines(tone, pencilLine([a, b], random, { passes: 1, amplitude: 0.5 }));
}

function curve(points: Point[], random: Random, tone: "ink" | "line" | "soft" = "ink", passes = 2) {
    return lines(tone, pencilLine(points, random, { passes, amplitude: 0.7, smooth: true }));
}

function shadow(region: Point[], random: Random): Drawing {
    return lines("shade", hatch(region, random, { angle: 0, spacing: 2.2, gap: 0.05, bend: 0.2 }));
}

function textLines(x: number, y: number, width: number, count: number, random: Random): Drawing[] {
    return Array.from({ length: count }, (_, index) =>
        rule(
            [x, y + index * 14],
            [x + width * (index === count - 1 ? 0.55 : between(random, 0.8, 1)), y + index * 14],
            random,
            "line",
        ),
    );
}

function tick(cx: number, cy: number, random: Random, size = 7): Drawing {
    return lines(
        "ink",
        pencilLine(
            [
                [cx - size, cy],
                [cx - size * 0.3, cy + size * 0.7],
                [cx + size, cy - size * 0.8],
            ],
            random,
            { passes: 1, amplitude: 0.5 },
        ),
    );
}

function pin(cx: number, cy: number, random: Random): Drawing[] {
    return [
        shape(ellipse(cx, cy, 7, 7, 16), random, {
            outline: "ink",
            passes: 1,
            smooth: true,
            hatches: [{ tone: "hatch", angle: 45, spacing: 2, gap: 0.2 }],
        }),
        rule([cx, cy + 7], [cx + 2, cy + 18], random, "ink"),
    ];
}

export function drawRaise(): Drawing[] {
    const random = seededRandom(7201);
    const drawings: Drawing[] = [];

    const board = rect(120, 90, 480, 330);
    drawings.push(shadow(rect(128, 332, 488, 346), random));
    drawings.push(
        shape(board, random, {
            outline: "ink",
            grainTone: "grain",
            grainDensity: 0.5,
            grainSize: 5,
        }),
    );
    drawings.push(shape(rect(136, 106, 464, 314), random, { outline: "soft", passes: 1 }));

    const card = rotated(rect(210, 150, 390, 270), -3, 300, 210);
    drawings.push(shadow(rotated(rect(216, 268, 396, 280), -3, 300, 210), random));
    drawings.push(shape(card, random, { outline: "ink" }));
    drawings.push(...textLines(232, 186, 130, 4, random));
    drawings.push(
        shape(ellipse(366, 176, 6, 6, 12), random, { outline: "line", passes: 1, smooth: true }),
    );
    drawings.push(...pin(300, 148, random));

    const pot: Point[] = [
        [238, 560],
        [362, 560],
        [346, 660],
        [254, 660],
    ];
    drawings.push(shadow(rect(246, 662, 372, 676), random));
    drawings.push(
        shape(pot, random, {
            outline: "ink",
            hatches: [
                {
                    tone: "hatch",
                    angle: 90,
                    spacing: 5,
                    gap: 0.3,
                    region: [
                        [320, 560],
                        [362, 560],
                        [346, 660],
                        [312, 660],
                    ],
                },
            ],
        }),
    );
    drawings.push(shape(rect(230, 540, 370, 562), random, { outline: "ink" }));
    drawings.push(
        lines(
            "shade",
            hatch(rect(246, 526, 354, 541), random, {
                angle: 0,
                spacing: 2.4,
                gap: 0.1,
                bend: 0.3,
            }),
        ),
    );

    drawings.push(
        curve(
            [
                [300, 536],
                [302, 500],
                [298, 462],
                [304, 420],
            ],
            random,
        ),
    );
    drawings.push(
        curve(
            [
                [302, 486],
                [330, 470],
                [352, 446],
            ],
            random,
            "ink",
            1,
        ),
    );
    drawings.push(
        curve(
            [
                [300, 452],
                [272, 438],
                [256, 414],
            ],
            random,
            "ink",
            1,
        ),
    );
    for (const [cx, cy, tilt] of [
        [364, 432, -35],
        [244, 400, 35],
        [312, 406, 10],
    ]) {
        const leaf = rotated(ellipse(cx, cy, 20, 9, 20), tilt, cx, cy);
        drawings.push(
            shape(leaf, random, {
                outline: "ink",
                passes: 1,
                smooth: true,
                hatches: [{ tone: "hatch", angle: tilt + 60, spacing: 3.2, gap: 0.3 }],
            }),
        );
    }

    drawings.push(
        lines(
            "line",
            [0, 1, 2]
                .map((dash) =>
                    pencilLine(
                        [
                            [300, 352 + dash * 24],
                            [300, 364 + dash * 24],
                        ],
                        random,
                        { passes: 1, amplitude: 0.3 },
                    ),
                )
                .join(""),
        ),
    );

    return drawings;
}

export function drawReview(): Drawing[] {
    const random = seededRandom(7202);
    const drawings: Drawing[] = [];

    const sheet = rotated(rect(150, 120, 450, 560), 2, 300, 340);
    drawings.push(shadow(rotated(rect(158, 558, 462, 574), 2, 300, 340), random));
    drawings.push(
        shape(sheet, random, {
            outline: "ink",
            grainTone: "grain",
            grainDensity: 0.2,
            grainSize: 4,
        }),
    );
    drawings.push(rule([176, 158], [276, 158], random, "ink"));
    drawings.push(rule([176, 162], [276, 162], random, "ink"));
    drawings.push(...textLines(176, 194, 180, 6, random));
    drawings.push(...textLines(176, 312, 180, 5, random));
    drawings.push(...textLines(176, 418, 180, 4, random));

    for (const [index, cy] of [200, 290, 380, 470].entries()) {
        const cx = 392 + (index % 2) * 10;
        const seal = rotated(ellipse(cx, cy, 24, 24, 28), index * 17, cx, cy);
        drawings.push(
            shape(seal, random, { outline: "ink", passes: 2, smooth: true, fill: false }),
        );
        drawings.push(lines("line", toPath(ellipse(cx, cy, 18, 18, 24), true)));
        drawings.push(tick(cx, cy + 1, random, 8));
    }

    const lens: Point = [238, 500];
    const lensRadius = 78;
    drawings.push(
        shape(ellipse(lens[0], lens[1], lensRadius + 8, lensRadius + 8, 44), random, {
            outline: "ink",
            passes: 2,
            smooth: true,
            fill: false,
        }),
    );
    drawings.push(
        shape(ellipse(lens[0], lens[1], lensRadius, lensRadius, 44), random, {
            outline: "line",
            passes: 1,
            smooth: true,
            fill: false,
            hatches: [
                {
                    tone: "hatch",
                    angle: 45,
                    spacing: 6,
                    gap: 0.4,
                    region: [
                        [lens[0] - 60, lens[1] - 50],
                        [lens[0] - 30, lens[1] - 70],
                        [lens[0] - 10, lens[1] - 62],
                        [lens[0] - 50, lens[1] - 24],
                    ],
                },
            ],
        }),
    );
    const handleStart: Point = [lens[0] + lensRadius * 0.72, lens[1] + lensRadius * 0.72];
    const handleEnd: Point = [handleStart[0] + 96, handleStart[1] + 96];
    const handle = rotated(
        rect(handleStart[0] - 10, handleStart[1], handleStart[0] + 10, handleStart[1] + 136),
        -45,
        handleStart[0],
        handleStart[1],
    );
    drawings.push(
        shape(handle, random, {
            outline: "ink",
            hatches: [{ tone: "hatch", angle: 45, spacing: 3, gap: 0.2 }],
        }),
    );
    drawings.push(
        shape(ellipse(handleEnd[0], handleEnd[1], 12, 12, 16), random, {
            outline: "ink",
            passes: 1,
            smooth: true,
        }),
    );

    return drawings;
}

export function drawMerge(): Drawing[] {
    const random = seededRandom(7203);
    const drawings: Drawing[] = [];
    const join: Point = [300, 400];
    const left: Point[] = [[150, 90], [160, 200], [214, 320], join];
    const right: Point[] = [[450, 90], [440, 200], [386, 320], join];
    const main: Point[] = [join, [300, 520], [300, 650]];
    const gauge = 26;

    const offsetTrack = (track: Point[], dx: number) => track.map(([x, y]): Point => [x + dx, y]);

    const sleepers = (track: Point[], count: number, spread: number) => {
        const result: Drawing[] = [];
        for (let step = 0; step < count; step += 1) {
            const t = (step + 0.5) / count;
            const index = Math.min(track.length - 2, Math.floor(t * (track.length - 1)));
            const local = t * (track.length - 1) - index;
            const a = track[index];
            const b = track[index + 1];
            const x = a[0] + (b[0] - a[0]) * local;
            const y = a[1] + (b[1] - a[1]) * local;
            const dx = b[0] - a[0];
            const dy = b[1] - a[1];
            const length = Math.hypot(dx, dy) || 1;
            const nx = -dy / length;
            const ny = dx / length;
            result.push(
                shape(
                    [
                        [x + nx * spread, y + ny * spread],
                        [x - nx * spread, y - ny * spread],
                        [x - nx * spread + 1.5, y - ny * spread + 5],
                        [x + nx * spread + 1.5, y + ny * spread + 5],
                    ],
                    random,
                    {
                        outline: "line",
                        passes: 1,
                        hatches: [{ tone: "hatch", angle: 0, spacing: 1.8, gap: 0.3 }],
                    },
                ),
            );
        }
        return result;
    };

    drawings.push(...sleepers(left, 9, gauge + 6));
    drawings.push(...sleepers(right, 9, gauge + 6));
    drawings.push(...sleepers(main, 7, gauge + 6));

    for (const track of [left, right]) {
        drawings.push(curve(offsetTrack(track, -gauge / 2), random, "ink", 2));
        drawings.push(curve(offsetTrack(track, gauge / 2), random, "ink", 2));
    }
    drawings.push(curve(offsetTrack(main, -gauge / 2), random, "ink", 2));
    drawings.push(curve(offsetTrack(main, gauge / 2), random, "ink", 2));

    drawings.push(
        lines(
            "shade",
            hatch(rect(80, 660, 520, 672), random, {
                angle: 0,
                spacing: 2.4,
                gap: 0.05,
                bend: 0.2,
            }),
        ),
    );
    drawings.push(rule([60, 660], [540, 660], random, "ink"));

    const post: Point = [398, 470];
    drawings.push(
        shape(rect(post[0] - 4, post[1], post[0] + 4, 660), random, { outline: "ink", passes: 1 }),
    );
    drawings.push(
        shape(rect(post[0], post[1] + 10, post[0] + 54, post[1] + 22), random, {
            outline: "ink",
            passes: 1,
            hatches: [
                {
                    tone: "dark",
                    angle: 60,
                    spacing: 4,
                    gap: 0.2,
                    region: rect(post[0] + 8, post[1] + 10, post[0] + 46, post[1] + 22),
                },
            ],
        }),
    );
    drawings.push(
        shape(ellipse(post[0], post[1] + 2, 9, 9, 16), random, {
            outline: "ink",
            passes: 1,
            smooth: true,
            hatches: [{ tone: "dark", angle: 45, spacing: 1.8, gap: 0 }],
        }),
    );

    const cart = rotated(rect(268, 556, 332, 598), 0, 300, 577);
    drawings.push(shadow(rect(262, 600, 344, 612), random));
    drawings.push(
        shape(cart, random, {
            outline: "ink",
            hatches: [{ tone: "hatch", angle: 90, spacing: 4, gap: 0.3 }],
        }),
    );
    drawings.push(shape(rect(262, 548, 338, 558), random, { outline: "ink", passes: 1 }));
    for (const x of [282, 318]) {
        drawings.push(
            shape(ellipse(x, 606, 8, 8, 16), random, { outline: "ink", passes: 1, smooth: true }),
        );
    }

    return drawings;
}
