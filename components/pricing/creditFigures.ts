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

function arc(
    cx: number,
    cy: number,
    radius: number,
    from: number,
    to: number,
    steps: number,
): Point[] {
    return Array.from({ length: steps + 1 }, (_, index): Point => {
        const angle = (from + ((to - from) * index) / steps) * RADIANS;
        return [cx + Math.cos(angle) * radius, cy - Math.sin(angle) * radius];
    });
}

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

function dashes(a: Point, b: Point, random: Random, dash = 7, gap = 6): Drawing {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const paths: string[] = [];
    for (let at = 0; at < length; at += dash + gap) {
        const start = at / length;
        const end = Math.min(at + dash, length) / length;
        const from: Point = [a[0] + (b[0] - a[0]) * start, a[1] + (b[1] - a[1]) * start];
        const to: Point = [a[0] + (b[0] - a[0]) * end, a[1] + (b[1] - a[1]) * end];
        paths.push(pencilLine([from, to], random, { passes: 1, amplitude: 0.3, reach: 0 }));
    }
    return lines("line", ...paths);
}

function shadow(region: Point[], random: Random): Drawing {
    return lines("shade", hatch(region, random, { angle: 0, spacing: 2.2, gap: 0.05, bend: 0.2 }));
}

function screw(x: number, y: number, random: Random): Drawing[] {
    return [
        shape(ellipse(x, y, 6, 6, 16), random, { outline: "line", passes: 1, smooth: true }),
        rule([x - 4, y - 3], [x + 4, y + 3], random, "line"),
    ];
}

export function drawMeter(): Drawing[] {
    const random = seededRandom(5101);
    const drawings: Drawing[] = [];
    const body = rect(150, 150, 450, 530);

    drawings.push(shadow(rect(158, 532, 458, 546), random));
    drawings.push(
        shape(body, random, {
            outline: "ink",
            grainTone: "grain",
            grainDensity: 0.3,
            grainSize: 4,
        }),
    );
    drawings.push(shape(rect(172, 172, 428, 508), random, { outline: "soft", passes: 1 }));
    for (const [x, y] of [
        [161, 161],
        [439, 161],
        [161, 519],
        [439, 519],
    ] as Point[]) {
        drawings.push(...screw(x, y, random));
    }

    const dial: Point = [300, 290];
    drawings.push(
        shape(ellipse(dial[0], dial[1], 88, 88, 48), random, {
            outline: "ink",
            smooth: true,
            hatches: [
                {
                    tone: "hatch",
                    angle: 45,
                    spacing: 5,
                    gap: 0.3,
                    region: ellipse(dial[0], dial[1], 88, 88, 48),
                },
            ],
        }),
    );
    drawings.push(
        shape(ellipse(dial[0], dial[1], 74, 74, 40), random, {
            outline: "line",
            passes: 1,
            smooth: true,
        }),
    );
    for (let tick = 0; tick <= 12; tick += 1) {
        const angle = (210 - tick * 20) * RADIANS;
        const major = tick % 3 === 0;
        const inner = major ? 56 : 62;
        drawings.push(
            rule(
                [dial[0] + Math.cos(angle) * inner, dial[1] - Math.sin(angle) * inner],
                [dial[0] + Math.cos(angle) * 70, dial[1] - Math.sin(angle) * 70],
                random,
                major ? "ink" : "line",
            ),
        );
    }
    const needle = 128 * RADIANS;
    drawings.push(
        lines(
            "ink",
            pencilLine(
                [
                    [dial[0] - Math.cos(needle) * 14, dial[1] + Math.sin(needle) * 14],
                    [dial[0] + Math.cos(needle) * 64, dial[1] - Math.sin(needle) * 64],
                ],
                random,
                { passes: 2, amplitude: 0.5 },
            ),
        ),
    );
    drawings.push(
        shape(ellipse(dial[0], dial[1], 6, 6, 16), random, {
            outline: "ink",
            passes: 1,
            smooth: true,
            hatches: [{ tone: "dark", angle: 45, spacing: 1.6, gap: 0 }],
        }),
    );

    const counter = rect(210, 408, 390, 456);
    drawings.push(shape(counter, random, { outline: "ink", passes: 1 }));
    for (const x of [255, 300, 345]) {
        drawings.push(rule([x, 408], [x, 456], random, "line"));
    }

    drawings.push(
        shape(rect(236, 478, 364, 490), random, {
            outline: "ink",
            passes: 1,
            hatches: [{ tone: "dark", angle: 0, spacing: 2, gap: 0 }],
        }),
    );
    const tapeBottom = 650;
    const torn: Point[] = Array.from({ length: 11 }, (_, index): Point => [
        364 - index * 12.8,
        tapeBottom + (index % 2 === 0 ? 0 : 7),
    ]);
    const tape: Point[] = [[236, 490], [364, 490], [364, tapeBottom], ...torn.slice(1)];
    drawings.push(shape(tape, random, { outline: "ink", passes: 1 }));
    for (const [index, y] of [518, 544, 570, 596, 622].entries()) {
        const width = index === 4 ? 46 : between(random, 56, 92);
        drawings.push(rule([256, y], [256 + width, y], random, index === 4 ? "ink" : "soft"));
    }
    drawings.push(rule([256, 609], [344, 609], random, "line"));

    return drawings;
}

export function drawJar(): Drawing[] {
    const random = seededRandom(5102);
    const drawings: Drawing[] = [];

    drawings.push(shadow(rect(196, 606, 420, 622), random));

    const lid = rect(206, 212, 394, 258);
    drawings.push(
        shape(lid, random, {
            outline: "ink",
            hatches: [{ tone: "hatch", angle: 90, spacing: 4.2, gap: 0.25 }],
        }),
    );
    for (const y of [226, 240]) drawings.push(rule([212, y], [388, y], random, "line"));

    const glass: Point[] = [
        [196, 262],
        [404, 262],
        [414, 274],
        [414, 596],
        [402, 610],
        [198, 610],
        [186, 596],
        [186, 274],
    ];
    drawings.push(shape(glass, random, { outline: "ink" }));
    drawings.push(rule([200, 300], [200, 560], random, "soft"));
    drawings.push(rule([400, 300], [400, 420], random, "soft"));

    const coinRows = [584, 566, 548, 530, 512, 494, 476];
    for (const [row, y] of coinRows.entries()) {
        const offset = row % 2 === 0 ? 0 : 19;
        const span = row < 5 ? 5 : row === 5 ? 4 : 2;
        for (let column = 0; column < span; column += 1) {
            const x = 224 + offset + column * 38 + between(random, -3, 3) + (row >= 5 ? 20 : 0);
            if (x < 206 || x > 394) continue;
            drawings.push(
                shape(ellipse(x, y + between(random, -2, 2), 17, 6.5, 22), random, {
                    outline: "line",
                    passes: 1,
                    smooth: true,
                }),
            );
        }
    }
    drawings.push(dashes([192, 440], [408, 440], random));

    for (const [x, y, tilt] of [
        [300, 96, -28],
        [334, 150, 18],
        [284, 186, -12],
    ]) {
        drawings.push(
            shape(rotated(ellipse(x, y, 18, 6.5, 22), tilt, x, y), random, {
                outline: "ink",
                passes: 1,
                smooth: true,
            }),
        );
        drawings.push(rule([x - 30, y - 16], [x - 30, y + 2], random, "soft"));
        drawings.push(rule([x + 30, y - 10], [x + 30, y + 10], random, "soft"));
    }

    return drawings;
}

export function drawTicket(): Drawing[] {
    const random = seededRandom(5103);
    const drawings: Drawing[] = [];
    const left = 110;
    const right = 490;
    const top = 236;
    const bottom = 456;
    const middle = (top + bottom) / 2;
    const notch = 22;

    drawings.push(shadow(rect(left + 8, bottom + 2, right + 8, bottom + 16), random));

    const outline: Point[] = [
        [left, top],
        [right, top],
        ...arc(right, middle, notch, 90, 270, 10),
        [right, bottom],
        [left, bottom],
        ...arc(left, middle, notch, 270, 450, 10),
    ];
    drawings.push(
        shape(outline, random, {
            outline: "ink",
            grainTone: "grain",
            grainDensity: 0.25,
            grainSize: 4,
        }),
    );
    drawings.push(
        shape(rect(left + 14, top + 14, right - 14, bottom - 14), random, {
            outline: "soft",
            passes: 1,
        }),
    );

    const stub = 380;
    drawings.push(dashes([stub, top + 6], [stub, bottom - 6], random, 6, 7));
    drawings.push(
        shape(ellipse(stub + 55, top + 50, 8, 8, 18), random, {
            outline: "ink",
            passes: 1,
            smooth: true,
            hatches: [{ tone: "dark", angle: 45, spacing: 1.8, gap: 0 }],
        }),
    );
    drawings.push(rule([stub + 30, bottom - 52], [stub + 80, bottom - 52], random, "line"));

    drawings.push(rule([left + 32, top + 60], [stub - 30, top + 60], random, "line"));
    drawings.push(rule([left + 32, top + 64], [stub - 30, top + 64], random, "soft"));
    drawings.push(rule([left + 32, bottom - 46], [stub - 30, bottom - 46], random, "soft"));

    const stamp: Point = [300, 584];
    drawings.push(
        shape(rotated(ellipse(stamp[0], stamp[1], 54, 54, 40), -9, stamp[0], stamp[1]), random, {
            outline: "ink",
            passes: 2,
            smooth: true,
            fill: false,
        }),
    );
    drawings.push(
        lines(
            "line",
            toPath(rotated(ellipse(stamp[0], stamp[1], 44, 44, 36), -9, stamp[0], stamp[1]), true),
        ),
    );
    for (const side of [-1, 1]) {
        drawings.push(
            rule(
                [stamp[0] + side * 30, stamp[1] - 1],
                [stamp[0] + side * 40, stamp[1] - 1],
                random,
                "line",
            ),
        );
    }

    return drawings;
}
