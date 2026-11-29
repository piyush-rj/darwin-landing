import { type HatchLayer, lines, shape } from "@/components/redesign/sketch/shape";
import {
    band,
    between,
    catmullRom,
    type Drawing,
    ellipse,
    hatch,
    lerp,
    pencilLine,
    type Point,
    type Random,
    type Tone,
    toPath,
} from "@/components/redesign/sketch/sketch";
import { seededRandom } from "@/lib/seededRandom";
import type { SketchLabel } from "@/types/sketch.type";

const PANEL_WIDTH = 500;
const PANEL_HEIGHT = 400;
const RAIL_OFFSET = 11;
const SLEEPER_SPACING = 15;
const AUTO_TRACK_Y = 138;
const SUPERVISED_TRACK_Y = 290;
const STEM_Y = 214;
const TRACK_END_X = 446;
const WALL_FOOT_Y = 100;
const SHELF_TOP_Y = 34;
const DOORWAY = { left: 252, right: 384 };

const AUTO_TRACK: Point[] = [
    [28, STEM_Y],
    [70, STEM_Y],
    [112, STEM_Y - 2],
    [150, STEM_Y - 16],
    [186, STEM_Y - 46],
    [222, AUTO_TRACK_Y + 8],
    [262, AUTO_TRACK_Y],
    [320, AUTO_TRACK_Y],
    [TRACK_END_X, AUTO_TRACK_Y],
];

const SUPERVISED_TRACK: Point[] = [
    [92, STEM_Y],
    [116, STEM_Y + 3],
    [150, STEM_Y + 16],
    [186, STEM_Y + 46],
    [222, SUPERVISED_TRACK_Y - 8],
    [262, SUPERVISED_TRACK_Y],
    [320, SUPERVISED_TRACK_Y],
    [TRACK_END_X, SUPERVISED_TRACK_Y],
];

type CrispOptions = {
    tone?: Tone;
    passes?: number;
    amplitude?: number;
    hatches?: HatchLayer[];
};

const rect = (x0: number, y0: number, x1: number, y1: number): Point[] => [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
];

const layer = (tone: Tone, angle: number, spacing: number, region?: Point[]): HatchLayer => ({
    tone,
    angle,
    spacing,
    gap: 0.05,
    bend: 0.2,
    region,
});

function rule(from: Point, to: Point, random: Random, tone: Tone = "soft") {
    return lines(tone, pencilLine([from, to], random, { passes: 1, amplitude: 0.4, reach: 2 }));
}

function shadeBand(region: Point[], random: Random, angle = 0, spacing = 1.8) {
    return lines("shade", hatch(region, random, { angle, spacing, gap: 0.03, bend: 0.2 }));
}

function crisp(points: Point[], random: Random, options: CrispOptions = {}): Drawing {
    const { tone = "line", passes = 1, amplitude = 0.3, hatches = [] } = options;
    const filled = shape(points, random, { outline: false, hatches });
    const outline = pencilLine(points, random, { closed: true, passes, amplitude, reach: 1.5 });
    return { fill: filled.fill, strokes: [...filled.strokes, { tone, d: outline }] };
}

function disc(
    centre: Point,
    radius: number,
    random: Random,
    tone: Tone = "line",
    hatches: HatchLayer[] = [],
): Drawing {
    return crisp(ellipse(centre[0], centre[1], radius, radius, 20), random, {
        tone,
        amplitude: 0.2,
        hatches,
    });
}

function rivets(centres: Point[]): Drawing {
    return lines("ink", ...centres.map(([x, y]) => toPath(ellipse(x, y, 0.8, 0.8, 5), true)));
}

function drawFloorSlabs(random: Random): Drawing {
    const vanishing: Point = [250, WALL_FOOT_Y];
    const depth = PANEL_HEIGHT - WALL_FOOT_Y;
    const farEdge = 16;
    const rowYs = [WALL_FOOT_Y + farEdge, 137, 162, 194, 232, 276, 326, 388];
    const edgeFor = (footX: number): Point => {
        const slope = (footX - vanishing[0]) / depth;
        if (footX < 0) return [0, vanishing[1] + (0 - vanishing[0]) / slope];
        if (footX > PANEL_WIDTH) return [PANEL_WIDTH, vanishing[1] + 250 / slope];
        return [footX, PANEL_HEIGHT];
    };
    const joints = Array.from({ length: 11 }, (_, index) => {
        const footX = -530 + index * 150;
        const near = edgeFor(footX);
        const far = lerp(vanishing, near, farEdge / (near[1] - WALL_FOOT_Y));
        return pencilLine([far, near], random, { passes: 1, amplitude: 0.4, reach: 0 });
    });
    const rows = rowYs.map((y) =>
        pencilLine(
            [
                [0, y],
                [PANEL_WIDTH, y],
            ],
            random,
            { passes: 1, amplitude: 0.4, reach: 0 },
        ),
    );
    return lines("soft", ...joints, ...rows);
}

function drawBookRow(x0: number, x1: number, shelfY: number, room: number, random: Random) {
    const spines: string[] = [];
    let x = x0 + 2;
    while (x < x1 - 6) {
        const width = between(random, 4.6, 8);
        const height = room * between(random, 0.55, 0.88);
        if (random() > 0.2) {
            spines.push(
                toPath([
                    [x, shelfY],
                    [x, shelfY - height],
                    [x + width, shelfY - height],
                    [x + width, shelfY],
                ]),
            );
        }
        x += width;
    }
    return spines;
}

function drawBookcase(x0: number, x1: number, random: Random): Drawing[] {
    const rowCount = 4;
    const rowHeight = (WALL_FOOT_Y - SHELF_TOP_Y) / rowCount;
    const shelfYs = [1, 2, 3, 4].map((row) => SHELF_TOP_Y + row * rowHeight);
    return [
        lines(
            "hatch",
            ...shelfYs.flatMap((shelfY) => drawBookRow(x0, x1, shelfY, rowHeight - 3, random)),
        ),
        lines(
            "soft",
            pencilLine(rect(x0, SHELF_TOP_Y, x1, WALL_FOOT_Y), random, {
                closed: true,
                passes: 1,
                amplitude: 0.4,
            }),
            ...shelfYs.slice(0, -1).map((shelfY) =>
                pencilLine(
                    [
                        [x0, shelfY],
                        [x1, shelfY],
                    ],
                    random,
                    { passes: 1, amplitude: 0.3, reach: 0 },
                ),
            ),
        ),
    ];
}

function drawLadder(foot: Point, random: Random): Drawing {
    const [x, y] = foot;
    const leftRail: [Point, Point] = [
        [x, y],
        [x + 13, y - 56],
    ];
    const rightRail: [Point, Point] = [
        [x + 9, y],
        [x + 22, y - 56],
    ];
    const rungs = [0.14, 0.3, 0.46, 0.62, 0.78, 0.92].map((t) =>
        toPath([lerp(leftRail[0], leftRail[1], t), lerp(rightRail[0], rightRail[1], t)]),
    );
    return {
        fill: toPath([leftRail[0], leftRail[1], rightRail[1], rightRail[0]], true),
        strokes: [
            {
                tone: "soft",
                d: [
                    pencilLine(leftRail, random, { passes: 1, amplitude: 0.3 }),
                    pencilLine(rightRail, random, { passes: 1, amplitude: 0.3 }),
                    ...rungs,
                ].join(""),
            },
        ],
    };
}

function drawDoorway(random: Random): Drawing[] {
    const { left, right } = DOORWAY;
    const centre = (left + right) / 2;
    return [
        crisp(rect(left, SHELF_TOP_Y - 4, right, WALL_FOOT_Y), random, { tone: "soft" }),
        lines(
            "soft",
            pencilLine(
                [
                    [left + 8, WALL_FOOT_Y],
                    [left + 8, SHELF_TOP_Y + 4],
                    [right - 8, SHELF_TOP_Y + 4],
                    [right - 8, WALL_FOOT_Y],
                ],
                random,
                { passes: 1, amplitude: 0.3, reach: 0 },
            ),
        ),
        crisp(rect(left - 6, SHELF_TOP_Y - 12, right + 6, SHELF_TOP_Y - 4), random, {
            tone: "soft",
        }),
        crisp(
            [
                [centre - 7, SHELF_TOP_Y - 14],
                [centre + 7, SHELF_TOP_Y - 14],
                [centre + 5, SHELF_TOP_Y + 2],
                [centre - 5, SHELF_TOP_Y + 2],
            ],
            random,
            { tone: "soft" },
        ),
    ];
}

function drawBackWall(random: Random): Drawing[] {
    const bayEdges = [0, 50, 101, 151, 202, DOORWAY.left];
    const rightEdges = [DOORWAY.right, 442, PANEL_WIDTH];
    const bays = [bayEdges, rightEdges].flatMap((edges) =>
        edges.slice(0, -1).map((edge, index): [number, number] => [edge, edges[index + 1]]),
    );
    const mouldings = [SHELF_TOP_Y - 8, 10].flatMap((y) => [
        pencilLine(
            [
                [0, y],
                [DOORWAY.left - 6, y],
            ],
            random,
            { passes: 1, amplitude: 0.3, reach: 0 },
        ),
        pencilLine(
            [
                [DOORWAY.right + 6, y],
                [PANEL_WIDTH, y],
            ],
            random,
            { passes: 1, amplitude: 0.3, reach: 0 },
        ),
    ]);
    return [
        lines("soft", ...mouldings),
        ...bays.flatMap(([x0, x1]) => drawBookcase(x0, x1, random)),
        drawLadder([120, WALL_FOOT_Y], random),
        ...drawDoorway(random),
        rule([0, WALL_FOOT_Y], [PANEL_WIDTH, WALL_FOOT_Y], random, "line"),
        rule([0, WALL_FOOT_Y + 3.5], [PANEL_WIDTH, WALL_FOOT_Y + 3.5], random),
    ];
}

function sleeperCentres(centreline: Point[]): Point[] {
    const centres: Point[] = [];
    let travelled = SLEEPER_SPACING / 2;
    for (let index = 1; index < centreline.length; index += 1) {
        const from = centreline[index - 1];
        const to = centreline[index];
        const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
        while (travelled < length) {
            centres.push(lerp(from, to, travelled / length));
            travelled += SLEEPER_SPACING;
        }
        travelled -= length;
    }
    return centres;
}

function drawSleeper([x, y]: Point, random: Random): Drawing {
    const reach = RAIL_OFFSET + 5;
    return crisp(
        [
            [x + 2, y - reach],
            [x + 7, y - reach],
            [x - 2, y + reach],
            [x - 7, y + reach],
        ],
        random,
        { tone: "soft", amplitude: 0.25 },
    );
}

function drawTrack(route: Point[], random: Random): Drawing[] {
    const centreline = catmullRom(route, false, 5);
    const shifted = (dy: number) => centreline.map(([x, y]): Point => [x, y + dy]);
    const bed = [...shifted(-RAIL_OFFSET - 5), ...shifted(RAIL_OFFSET + 5).reverse()];
    const rail = (dy: number, tone: Tone) =>
        lines(tone, pencilLine(shifted(dy), random, { passes: 1, amplitude: 0.3, reach: 1 }));
    return [
        { fill: toPath(bed, true), strokes: [] },
        ...sleeperCentres(centreline).map((centre) => drawSleeper(centre, random)),
        rail(-RAIL_OFFSET, "line"),
        rail(RAIL_OFFSET - 2.6, "soft"),
        rail(RAIL_OFFSET, "ink"),
    ];
}

function drawArrow(tip: Point, random: Random): Drawing[] {
    const [x, y] = tip;
    const head: Point[] = [
        [x, y],
        [x - 16, y - 9],
        [x - 12, y],
        [x - 16, y + 9],
    ];
    return [
        rule([x - 26, y], [x - 11, y], random, "ink"),
        crisp(head, random, { tone: "ink", hatches: [layer("dark", 60, 1.5)] }),
    ];
}

function drawBooks(left: number, floor: number, random: Random): Drawing[] {
    const spines = [
        { width: 9, height: 20, lean: 0 },
        { width: 7, height: 15, lean: 0 },
        { width: 10, height: 23, lean: 0 },
        { width: 8, height: 18, lean: 0 },
        { width: 8, height: 19, lean: 7 },
    ];
    const drawings: Drawing[] = [];
    let x = left;
    spines.forEach(({ width, height, lean }) => {
        const spine: Point[] = [
            [x + lean, floor - height],
            [x + width + lean, floor - height + lean * 0.3],
            [x + width, floor],
            [x, floor],
        ];
        const bandAt = (t: number) =>
            toPath([lerp(spine[0], spine[3], t), lerp(spine[1], spine[2], t)]);
        drawings.push(crisp(spine, random), lines("soft", bandAt(0.18), bandAt(0.28)));
        x += width + 1;
    });
    return drawings;
}

function drawWheel(centre: Point, random: Random): Drawing[] {
    const [cx, cy] = centre;
    const spokes = [20, 80, 140].map((degrees) => {
        const radians = (degrees * Math.PI) / 180;
        const dx = Math.cos(radians) * 5.4;
        const dy = Math.sin(radians) * 5.4;
        return toPath([
            [cx - dx, cy - dy],
            [cx + dx, cy + dy],
        ]);
    });
    return [
        disc(centre, 7.6, random, "ink"),
        lines("soft", toPath(ellipse(cx, cy, 5.5, 5.5, 16), true), ...spokes),
        disc(centre, 2.1, random, "ink", [layer("dark", 0, 1.2)]),
    ];
}

function drawCart(left: number, trackY: number, random: Random): Drawing[] {
    const wheelY = trackY - 3;
    const floor = wheelY - 6;
    const top = floor - 26;
    const inset = (y: number) => ((y - top) / (floor - top)) * 6;
    const body: Point[] = [
        [left - 2, top],
        [left + 60, top],
        [left + 54, floor],
        [left + 4, floor],
    ];
    const shadedSide: Point[] = [
        [left + 45, top + 4],
        [left + 59.5, top + 4],
        [left + 54, floor],
        [left + 43, floor],
    ];
    const seams = [top + 11.5, top + 19].map((y) =>
        pencilLine(
            [
                [left - 1 + inset(y), y],
                [left + 59 - inset(y), y],
            ],
            random,
            { passes: 1, amplitude: 0.3, reach: 0 },
        ),
    );
    const strapXs: [number, number][] = [
        [left + 11, 1],
        [left + 47, -1],
    ];
    const straps = strapXs.flatMap(([x, lean]) => [
        toPath([
            [x - 1.5, top + 4],
            [x - 1.5 + lean * 2, floor],
        ]),
        toPath([
            [x + 1.5, top + 4],
            [x + 1.5 + lean * 2, floor],
        ]),
    ]);
    const strapRivets = strapXs.flatMap(([x, lean]): Point[] => [
        [x + lean * 0.4, top + 8],
        [x + lean * 1.1, top + 15.5],
        [x + lean * 1.7, top + 23],
    ]);
    return [
        shadeBand(
            rect(left + 2, trackY + RAIL_OFFSET + 1.5, left + 64, trackY + RAIL_OFFSET + 5),
            random,
        ),
        ...drawBooks(left + 7, top + 2, random),
        crisp(body, random, {
            tone: "ink",
            passes: 2,
            hatches: [layer("shade", 62, 2.2, shadedSide)],
        }),
        lines("line", ...seams, ...straps),
        rivets(strapRivets),
        crisp(rect(left - 4, top - 2, left + 62, top + 4), random, { tone: "ink" }),
        lines(
            "ink",
            pencilLine(
                [
                    [left - 2, top + 2],
                    [left - 12, top - 10],
                    [left - 19, top - 10],
                ],
                random,
                { passes: 1, amplitude: 0.3, reach: 1 },
            ),
        ),
        lines(
            "line",
            toPath([
                [left + 12, floor],
                [left + 16, wheelY],
                [left + 20, floor],
            ]),
            toPath([
                [left + 40, floor],
                [left + 44, wheelY],
                [left + 48, floor],
            ]),
            toPath([
                [left + 16, wheelY],
                [left + 44, wheelY],
            ]),
        ),
        ...drawWheel([left + 16, wheelY], random),
        ...drawWheel([left + 44, wheelY], random),
    ];
}

function drawSpeedLines(right: number, trackY: number, random: Random): Drawing {
    const streaks: [number, number, number][] = [
        [-34, 44, 0],
        [-26, 28, 4],
        [-18, 50, 0],
        [-10, 24, 8],
        [-3, 16, 2],
    ];
    return lines(
        "line",
        ...streaks.map(([dy, length, inset]) =>
            pencilLine(
                [
                    [right - inset - length, trackY + dy],
                    [right - inset, trackY + dy],
                ],
                random,
                { passes: 1, amplitude: 0.4 },
            ),
        ),
    );
}

function drawPost(base: Point, height: number, random: Random): Drawing[] {
    const [x, y] = base;
    const top = y - height;
    return [
        shadeBand(rect(x - 6, y, x + 13, y + 3), random),
        crisp(rect(x - 4.5, top, x + 4.5, y - 5), random, {
            tone: "ink",
            hatches: [layer("shade", 90, 1.7, rect(x + 1.5, top, x + 4.5, y - 5))],
        }),
        crisp(rect(x - 7, y - 5, x + 7, y), random, { tone: "ink" }),
        crisp(rect(x - 6.5, top - 4, x + 6.5, top), random, { tone: "ink" }),
    ];
}

function drawGate(trackY: number, random: Random): Drawing[] {
    const nearBase: Point = [346, trackY + 28];
    const farBase: Point = [376, trackY - 24];
    const boomHeight = 38;
    const boomWidth = 11;
    const pivot: Point = [nearBase[0], nearBase[1] - boomHeight];
    const rest: Point = [farBase[0], farBase[1] - boomHeight];
    const boom = band(lerp(pivot, rest, -0.3), lerp(pivot, rest, 1.08), boomWidth);
    const stripeCount = 7;
    const stripes: string[] = [];
    for (let index = 0; index < stripeCount; index += 2) {
        const stripe = band(
            lerp(pivot, rest, index / stripeCount),
            lerp(pivot, rest, (index + 1) / stripeCount),
            boomWidth,
        );
        stripes.push(
            hatch(stripe, random, { angle: 30, spacing: 1.2, gap: 0, trim: 0.3 }),
            toPath(stripe, true),
        );
    }
    const counterweight = band(lerp(pivot, rest, -0.36), lerp(pivot, rest, -0.12), 17);
    return [
        ...drawPost(farBase, boomHeight + 4, random),
        crisp(boom, random, { tone: "ink" }),
        lines("ink", ...stripes),
        ...drawPost(nearBase, boomHeight + 6, random),
        crisp(counterweight, random, { tone: "ink", hatches: [layer("dark", -30, 1.7)] }),
        disc(pivot, 2.6, random, "ink"),
        rivets([
            [pivot[0] - 2.5, pivot[1] + 9],
            [pivot[0] + 2.5, pivot[1] + 9],
        ]),
    ];
}

function drawSeal(centre: Point, random: Random): Drawing[] {
    const [x, y] = centre;
    return [
        lines(
            "line",
            pencilLine(ellipse(x, y, 11.2, 11.2, 20), random, {
                closed: true,
                passes: 1,
                amplitude: 0.4,
            }),
            toPath(ellipse(x, y, 8.4, 8.4, 16), true),
        ),
        lines(
            "ink",
            pencilLine(
                [
                    [x - 5.5, y],
                    [x - 1.5, y + 4.6],
                    [x + 6.5, y - 5.5],
                ],
                random,
                { passes: 2, amplitude: 0.3, reach: 1 },
            ),
        ),
    ];
}

function drawPlanSheet(left: number, top: number, random: Random): Drawing[] {
    const right = left + 70;
    const bottom = top + 96;
    const fold = 13;
    const centre = (left + right) / 2;
    const sheet: Point[] = [
        [left, top + 2],
        [right - fold, top],
        [right, top + fold],
        [right + 2, bottom - 2],
        [left + 3, bottom],
    ];
    const clip: Point[] = [
        [centre - 13, top + 2],
        [centre - 13, top - 5],
        [centre - 6, top - 5],
        [centre - 4, top - 9],
        [centre + 4, top - 9],
        [centre + 6, top - 5],
        [centre + 13, top - 5],
        [centre + 13, top + 2],
    ];
    const drawings: Drawing[] = [
        shadeBand(rect(left + 2, bottom + 6, right + 9, bottom + 9), random),
        crisp(rect(left - 5, top - 4, right + 6, bottom + 6), random, {
            tone: "ink",
            passes: 2,
            hatches: [
                layer("shade", 90, 1.8, rect(right + 2, top + 14, right + 5, bottom + 2)),
                layer("shade", 0, 1.8, rect(left + 6, bottom, right + 5, bottom + 2.6)),
            ],
        }),
        crisp(sheet, random, { tone: "ink" }),
        lines(
            "line",
            pencilLine(
                [
                    [right - fold, top],
                    [right - fold + 1, top + fold],
                    [right, top + fold],
                ],
                random,
                { passes: 1, amplitude: 0.3, reach: 0 },
            ),
            pencilLine(
                [
                    [left + 9, top + 23],
                    [right - 12, top + 23],
                ],
                random,
                { passes: 1, amplitude: 0.3 },
            ),
        ),
        crisp(clip, random, { tone: "ink", hatches: [layer("shade", 0, 1.5)] }),
    ];
    [34, 47, 60].forEach((offset, index) => {
        const y = top + offset;
        const wordBreak = left + 36 + index * 3;
        drawings.push(
            lines(
                "line",
                pencilLine(rect(left + 9, y - 3.5, left + 16, y + 3.5), random, {
                    closed: true,
                    passes: 1,
                    amplitude: 0.3,
                    reach: 1,
                }),
                toPath([
                    [left + 22, y],
                    [wordBreak, y],
                ]),
            ),
            lines(
                "soft",
                toPath([
                    [wordBreak + 3, y],
                    [right - 10 - index * 9, y],
                ]),
            ),
        );
    });
    drawings.push(
        ...drawSeal([left + 24, bottom - 17], random),
        lines(
            "line",
            pencilLine(
                [
                    [left + 41, bottom - 13],
                    [left + 44, bottom - 18],
                    [left + 47, bottom - 12],
                    [left + 50, bottom - 17],
                    [left + 54, bottom - 12],
                    [left + 58, bottom - 16],
                    [left + 63, bottom - 13],
                ],
                random,
                { passes: 1, amplitude: 0.3, smooth: true, reach: 1 },
            ),
        ),
        lines(
            "soft",
            toPath([
                [left + 40, bottom - 9],
                [left + 65, bottom - 9.5],
            ]),
        ),
    );
    return drawings;
}

function turn(points: Point[], pivot: Point, degrees: number): Point[] {
    const radians = (degrees * Math.PI) / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    return points.map(([x, y]): Point => {
        const dx = x - pivot[0];
        const dy = y - pivot[1];
        return [pivot[0] + dx * cos - dy * sin, pivot[1] + dx * sin + dy * cos];
    });
}

function drawStamp(foot: Point, degrees: number, random: Random): Drawing[] {
    const [x, y] = foot;
    const tilted = (points: Point[]) => turn(points, foot, degrees);
    const pad = tilted(rect(x - 15, y - 9, x + 15, y));
    const padFace = tilted(rect(x - 15, y - 3.5, x + 15, y));
    const collar = tilted(rect(x - 10, y - 14, x + 10, y - 9));
    const neck = tilted([
        [x - 4, y - 14],
        [x + 4, y - 14],
        [x + 5, y - 30],
        [x - 5, y - 30],
    ]);
    const knobCentre = tilted([[x, y - 38]])[0];
    const knob = ellipse(knobCentre[0], knobCentre[1], 11, 10, 22);
    const knobShade = ellipse(knobCentre[0] + 4, knobCentre[1] + 3.5, 7.5, 6.5, 14);
    const impact = [-15, 0, 15].map((offset) => {
        const [from, to] = tilted([
            [x + offset, y + 4],
            [x + offset * 1.3, y + 10],
        ]);
        return toPath([from, to]);
    });
    return [
        lines("line", ...impact),
        crisp(neck, random, { tone: "ink" }),
        crisp(knob, random, {
            tone: "ink",
            amplitude: 0.25,
            hatches: [layer("shade", 50, 2, knobShade)],
        }),
        crisp(collar, random, { tone: "ink" }),
        crisp(pad, random, { tone: "ink", hatches: [layer("dark", degrees, 1.3, padFace)] }),
    ];
}

function drawPointsLever(base: Point, random: Random): Drawing[] {
    const [x, y] = base;
    const handleTop: Point = [x + 16, y - 40];
    const quadrant = Array.from({ length: 13 }, (_, index): Point => {
        const radians = ((38 + index * 8.7) * Math.PI) / 180;
        return [x + Math.cos(radians) * 20, y - 7 - Math.sin(radians) * 20];
    });
    const notches = [64, 116].map((degrees) => {
        const radians = (degrees * Math.PI) / 180;
        return toPath([
            [x + Math.cos(radians) * 16.5, y - 7 - Math.sin(radians) * 16.5],
            [x + Math.cos(radians) * 23, y - 7 - Math.sin(radians) * 23],
        ]);
    });
    const plate: Point[] = [
        [x - 14, y],
        [x - 10, y - 9],
        [x + 12, y - 9],
        [x + 16, y],
    ];
    return [
        shadeBand(rect(x - 10, y, x + 24, y + 3), random),
        lines(
            "line",
            pencilLine(quadrant, random, { passes: 1, amplitude: 0.3, reach: 1 }),
            ...notches,
            pencilLine(
                [
                    [x + 14, y - 3],
                    [x + 44, y + 2],
                ],
                random,
                { passes: 1, amplitude: 0.3, reach: 1 },
            ),
        ),
        crisp(band([x + 0.5, y - 7], handleTop, 3.4), random, { tone: "ink", amplitude: 0.2 }),
        disc([handleTop[0] + 1, handleTop[1] - 3], 5.6, random, "ink", [layer("dark", 45, 1.4)]),
        crisp(plate, random, { tone: "ink" }),
        rivets([
            [x - 9, y - 3],
            [x + 11, y - 3],
        ]),
    ];
}

function drawBookStack(left: number, floor: number, random: Random): Drawing[] {
    const volumes = [
        { inset: 0, width: 36, height: 8 },
        { inset: 3, width: 30, height: 7 },
        { inset: 1, width: 27, height: 6 },
    ];
    const drawings: Drawing[] = [shadeBand(rect(left + 3, floor, left + 42, floor + 3), random)];
    let bottom = floor;
    volumes.forEach(({ inset, width, height }) => {
        const x0 = left + inset;
        const top = bottom - height;
        drawings.push(
            crisp(rect(x0, top, x0 + width, bottom), random),
            lines(
                "soft",
                toPath([
                    [x0 + 5, top],
                    [x0 + 5, bottom],
                ]),
                toPath([
                    [x0 + 8, top],
                    [x0 + 8, bottom],
                ]),
                toPath([
                    [x0 + width - 4, top + 2],
                    [x0 + width - 4, bottom - 2],
                ]),
            ),
        );
        bottom = top;
    });
    return drawings;
}

function drawExecutionMode(): Drawing[] {
    const random = seededRandom(9417);
    return [
        drawFloorSlabs(random),
        ...drawBackWall(random),
        ...drawTrack(AUTO_TRACK, random),
        ...drawTrack(SUPERVISED_TRACK, random),
        ...drawArrow([474, AUTO_TRACK_Y], random),
        ...drawArrow([474, SUPERVISED_TRACK_Y], random),
        ...drawPointsLever([66, STEM_Y - RAIL_OFFSET - 8], random),
        ...drawBookStack(236, 224, random),
        drawSpeedLines(276, AUTO_TRACK_Y, random),
        ...drawCart(288, AUTO_TRACK_Y, random),
        ...drawPlanSheet(395, 168, random),
        ...drawStamp([447, 233], 20, random),
        ...drawCart(258, SUPERVISED_TRACK_Y, random),
        ...drawGate(SUPERVISED_TRACK_Y, random),
    ];
}

export const EXECUTION_MODE_DRAWING: Drawing[] = drawExecutionMode();

export const EXECUTION_MODE_LABELS: SketchLabel[] = [
    { x: 318, y: 66, text: "AUTO PILOT", anchor: "middle", size: 12 },
    { x: 290, y: 350, text: "SUPERVISED", anchor: "middle", size: 12 },
    { x: 404, y: 186, text: "PLAN", anchor: "start", size: 10 },
];
