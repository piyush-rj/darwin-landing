import { lines, shape, type ShapeOptions } from "@/components/redesign/sketch/shape";
import {
    band,
    between,
    type Drawing,
    ellipse,
    grain,
    hatch,
    lerp,
    offsetPolygon,
    pencilLine,
    type Point,
    type Random,
    toPath,
} from "@/components/redesign/sketch/sketch";
import { seededRandom } from "@/lib/seededRandom";
import type { SketchLabel } from "@/types/sketch.type";

type Verdict = "fails" | "passes";

type Placement = { centre: Point; tilt: number };

type TestSheet = Placement & { verdict: Verdict; backSheet: Placement };

const FIGURE_WIDTH = 500;
const FIGURE_HEIGHT = 400;
const SHELF_TOP = 40;
const DESK_TOP = 48;
const BOARD_HEIGHT = 48;
const BOARD_JOINTS = [[236], [262], [], [], [258], [236], [150, 352], [60, 280, 440]];
const SHEET_HALF_WIDTH = 78;
const SHEET_HALF_HEIGHT = 112;
const DOG_EAR = 22;
const SEAL_CENTRE: Point = [0, 34];
const SEAL_RADIUS = 37;
const SEAL_INNER_RADIUS = 30;
const WRITING_LEFT = -50;
const WRITING_RIGHT = 62;
const WRITING_LAYOUT_SEED = 311;

const FAILING_SHEET: TestSheet = {
    centre: [134, 196],
    tilt: -4,
    verdict: "fails",
    backSheet: { centre: [130, 197], tilt: 2 },
};
const PASSING_SHEET: TestSheet = {
    centre: [366, 194],
    tilt: 3,
    verdict: "passes",
    backSheet: { centre: [370, 195], tilt: -3 },
};
const STAMP_PAD: Placement = { centre: [412, 349], tilt: -5 };
const RUBBER_STAMP: Placement = { centre: [84, 350], tilt: 8 };

const rect = (x0: number, y0: number, x1: number, y1: number): Point[] => [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
];

function place(placement: Placement, local: Point): Point {
    const radians = (placement.tilt * Math.PI) / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    return [
        placement.centre[0] + local[0] * cos - local[1] * sin,
        placement.centre[1] + local[0] * sin + local[1] * cos,
    ];
}

const placeAll = (placement: Placement, points: Point[]) =>
    points.map((point) => place(placement, point));

function headingLabel(sheet: TestSheet, text: string): SketchLabel {
    const [x, y] = place(sheet, [0, -SHEET_HALF_HEIGHT - 16]);
    return { x, y, text, size: 12 };
}

function verdictLabel(sheet: TestSheet, text: string): SketchLabel {
    const [x, y] = place(sheet, [0, SHEET_HALF_HEIGHT - 14]);
    return { x, y, text, size: 13 };
}

const DESK_LABELS: SketchLabel[] = [
    headingLabel(FAILING_SHEET, "BEFORE"),
    headingLabel(PASSING_SHEET, "AFTER"),
    { x: 251, y: 180, text: "FIX", size: 12 },
];

export const BUG_PROOF_LABELS: SketchLabel[] = [
    ...DESK_LABELS,
    verdictLabel(FAILING_SHEET, "FAILS"),
    verdictLabel(PASSING_SHEET, "PASSES"),
];

function labelClearing({ x, y, text, size = 11 }: SketchLabel): Point[] {
    const halfWidth = text.length * size * 0.38 + 12;
    return rect(x - halfWidth, y - size - 8, x + halfWidth, y + 8);
}

function crispShape(
    points: Point[],
    random: Random,
    options: ShapeOptions & { amplitude?: number } = {},
): Drawing {
    const { outline = "line", passes = 1, amplitude = 0.45, ...surface } = options;
    const drawing = shape(points, random, { ...surface, outline: false });
    if (!outline) return drawing;
    const edge = pencilLine(points, random, {
        closed: true,
        smooth: surface.smooth ?? false,
        passes,
        amplitude,
        reach: 2,
    });
    return { ...drawing, strokes: [...drawing.strokes, { tone: outline, d: edge }] };
}

function stroke(a: Point, b: Point, random: Random, amplitude = 0.4) {
    return pencilLine([a, b], random, { passes: 1, amplitude, reach: 1 });
}

function boldStroke(points: Point[], random: Random): Drawing {
    const nudges: Point[] = [
        [0, 0],
        [0.9, 0.6],
        [-0.6, 0.9],
    ];
    return lines(
        "ink",
        ...nudges.map(([dx, dy]) =>
            pencilLine(offsetPolygon(points, dx, dy), random, {
                passes: 1,
                amplitude: 0.5,
                reach: 2,
            }),
        ),
    );
}

function shadowStrip(
    placement: Placement,
    halfWidth: number,
    halfHeight: number,
    depth: number,
    random: Random,
): Drawing {
    const strip = placeAll(placement, [
        [halfWidth, -halfHeight + depth],
        [halfWidth + depth, -halfHeight + depth * 2],
        [halfWidth + depth, halfHeight + depth],
        [-halfWidth + depth, halfHeight + depth],
        [-halfWidth, halfHeight],
        [halfWidth, halfHeight],
    ]);
    return lines("shade", hatch(strip, random, { angle: 40, spacing: 2.6, gap: 0.03, bend: 0.2 }));
}

function deskWithLabelClearings(): Point[] {
    const desk = rect(0, DESK_TOP, FIGURE_WIDTH, FIGURE_HEIGHT);
    return DESK_LABELS.map(labelClearing).reduce(
        (outline, clearing) => [...outline, ...clearing, clearing[0], desk[0]],
        [...desk, desk[0]],
    );
}

function drawDeskBoards(random: Random): Drawing[] {
    const seams: string[] = [];
    const nails: string[] = [];
    BOARD_JOINTS.forEach((joints, row) => {
        const top = DESK_TOP + row * BOARD_HEIGHT;
        const bottom = Math.min(top + BOARD_HEIGHT, FIGURE_HEIGHT);
        if (row > 0) seams.push(stroke([0, top], [FIGURE_WIDTH, top], random, 0.5));
        for (const x of joints) {
            seams.push(stroke([x, top], [x, bottom], random, 0.3));
            for (const nailX of [x - 6, x + 6]) {
                nails.push(toPath(ellipse(nailX, (top + bottom) / 2, 1.2, 1.2, 6), true));
            }
        }
    });
    return [
        lines("grain", grain(deskWithLabelClearings(), random, { density: 0.16, size: 4 })),
        lines("soft", ...seams),
        lines("line", ...nails),
    ];
}

function drawBookShelf(random: Random): Drawing[] {
    const spines: string[] = [];
    for (let x = 2; x < FIGURE_WIDTH - 8;) {
        const thickness = Math.min(between(random, 13, 28), FIGURE_WIDTH - 2 - x);
        const top = between(random, 4, 17);
        const bandY = top + between(random, 5, 9);
        const spine: Point[] = [
            [x, SHELF_TOP],
            [x, top],
            [x + thickness, top],
            [x + thickness, SHELF_TOP],
        ];
        spines.push(
            pencilLine(spine, random, { passes: 1, amplitude: 0.4, reach: 0 }),
            stroke([x, bandY], [x + thickness, bandY], random, 0.2),
            stroke([x, SHELF_TOP - 6], [x + thickness, SHELF_TOP - 6], random, 0.2),
        );
        x += thickness;
    }
    return [
        lines("soft", ...spines),
        crispShape(rect(0, SHELF_TOP, FIGURE_WIDTH, DESK_TOP), random, { outline: "line" }),
        lines(
            "shade",
            hatch(rect(0, DESK_TOP - 3, FIGURE_WIDTH, DESK_TOP), random, {
                angle: 0,
                spacing: 1.6,
                gap: 0.03,
                bend: 0.2,
            }),
        ),
    ];
}

function sheetPaper(sheet: TestSheet, random: Random): Drawing[] {
    const w = SHEET_HALF_WIDTH;
    const h = SHEET_HALF_HEIGHT;
    const outline = placeAll(sheet, [
        [-w, -h],
        [w - DOG_EAR, -h],
        [w, -h + DOG_EAR],
        [w, h],
        [-w, h],
    ]);
    const fold = placeAll(sheet, [
        [w - DOG_EAR, -h],
        [w - DOG_EAR - 2, -h + DOG_EAR + 2],
        [w, -h + DOG_EAR],
    ]);
    return [
        crispShape(placeAll(sheet.backSheet, rect(-w, -h, w, h)), random, { outline: "line" }),
        shadowStrip(sheet, w, h, 5, random),
        crispShape(outline, random, { outline: "ink" }),
        crispShape(fold, random, {
            outline: "line",
            hatches: [{ tone: "shade", angle: 45, spacing: 2.2, gap: 0.05 }],
        }),
    ];
}

function sheetFurniture(sheet: TestSheet, random: Random): Drawing[] {
    const h = SHEET_HALF_HEIGHT;
    const punchHoles = [-56, 60].map((y) =>
        crispShape(placeAll(sheet, ellipse(-68, y, 3.4, 3.4, 12)), random, {
            smooth: true,
            outline: "line",
            amplitude: 0.2,
            hatches: [{ tone: "dark", angle: 40, spacing: 1.5, gap: 0 }],
        }),
    );
    return [
        lines("soft", stroke(place(sheet, [-58, -h + 3]), place(sheet, [-58, h - 3]), random, 0.3)),
        ...punchHoles,
    ];
}

function dashedRow(
    sheet: TestSheet,
    y: number,
    from: number,
    to: number,
    layout: Random,
    random: Random,
) {
    const dashes: string[] = [];
    for (let x = from; x < to - 4;) {
        const end = Math.min(x + between(layout, 6, 22), to);
        dashes.push(stroke(place(sheet, [x, y]), place(sheet, [end, y]), random));
        if (dashes.length > 2 && layout() < 0.14) break;
        x = end + between(layout, 3, 6);
    }
    return dashes;
}

function sheetWriting(sheet: TestSheet, random: Random): Drawing[] {
    const layout = seededRandom(WRITING_LAYOUT_SEED);
    const titleBar = placeAll(sheet, rect(WRITING_LEFT, -97, 8, -87));
    const idBox = placeAll(sheet, rect(30, -97, 48, -87));
    const codeBlock = placeAll(sheet, rect(WRITING_LEFT, -61, WRITING_RIGHT, -17));
    const codeIndents = [0, 8, 16, 8, 0];
    const proseRows = [-77, -69].flatMap((y) =>
        dashedRow(sheet, y, WRITING_LEFT, WRITING_RIGHT, layout, random),
    );
    const codeRows = codeIndents.flatMap((indent, index) => {
        const y = -54 + index * 8;
        return [
            stroke(place(sheet, [-47, y]), place(sheet, [-44, y]), random, 0.2),
            ...dashedRow(sheet, y, -35 + indent, WRITING_RIGHT - 4, layout, random),
        ];
    });
    const sideNotes = [50, 58, 66].flatMap((y) => dashedRow(sheet, y, 42, 66, layout, random));
    const checkRows = [8, 62].flatMap((y) => [
        pencilLine(placeAll(sheet, rect(-52, y - 3, -46, y + 3)), random, {
            closed: true,
            passes: 1,
            amplitude: 0.3,
        }),
        stroke(place(sheet, [-43, y]), place(sheet, [-31, y]), random),
    ]);
    return [
        crispShape(titleBar, random, {
            outline: "line",
            hatches: [{ tone: "dark", angle: 0, spacing: 1.6, gap: 0.03, bend: 0.2 }],
        }),
        crispShape(idBox, random, { outline: "line" }),
        crispShape(codeBlock, random, { outline: "soft" }),
        lines("soft", stroke(place(sheet, [-40, -60]), place(sheet, [-40, -18]), random, 0.3)),
        lines("line", ...proseRows, ...codeRows, ...sideNotes, ...checkRows),
    ];
}

function verdictStrokes(verdict: Verdict): Point[][] {
    const [cx, cy] = SEAL_CENTRE;
    if (verdict === "fails") {
        return [
            [
                [cx - 18, cy - 18],
                [cx + 18, cy + 18],
            ],
            [
                [cx + 18, cy - 18],
                [cx - 18, cy + 18],
            ],
        ];
    }
    return [
        [
            [cx - 21, cy + 2],
            [cx - 7, cy + 18],
        ],
        [
            [cx - 7, cy + 18],
            [cx + 22, cy - 20],
        ],
    ];
}

function sealTicks(sheet: TestSheet) {
    const [cx, cy] = SEAL_CENTRE;
    const count = 36;
    return Array.from({ length: count }, (_, index) => {
        const angle = (index / count) * Math.PI * 2;
        const inner = SEAL_INNER_RADIUS + 1.8;
        const outer = SEAL_RADIUS - 1.6;
        return toPath(
            placeAll(sheet, [
                [cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner],
                [cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer],
            ]),
        );
    });
}

function sheetSeal(sheet: TestSheet, random: Random): Drawing[] {
    const [cx, cy] = SEAL_CENTRE;
    const ring = placeAll(sheet, ellipse(cx, cy, SEAL_RADIUS, SEAL_RADIUS, 36));
    const innerRing = placeAll(sheet, ellipse(cx, cy, SEAL_INNER_RADIUS, SEAL_INNER_RADIUS, 28));
    return [
        crispShape(ring, random, { smooth: true, outline: "ink", amplitude: 0.5 }),
        lines("soft", ...sealTicks(sheet)),
        lines(
            "line",
            pencilLine(innerRing, random, {
                closed: true,
                smooth: true,
                passes: 1,
                amplitude: 0.4,
            }),
        ),
        ...verdictStrokes(sheet.verdict).map((mark) => boldStroke(placeAll(sheet, mark), random)),
    ];
}

function drawSheet(sheet: TestSheet, random: Random): Drawing[] {
    return [
        ...sheetPaper(sheet, random),
        ...sheetFurniture(sheet, random),
        ...sheetWriting(sheet, random),
        ...sheetSeal(sheet, random),
    ];
}

function drawFixArrow(random: Random): Drawing[] {
    const tail: Point = [229, 206];
    const tip: Point = [273, 206];
    const barbs: Point[] = [[tip[0] - 13, tip[1] - 10], tip, [tip[0] - 13, tip[1] + 10]];
    return [boldStroke([tail, tip], random), boldStroke(barbs, random)];
}

function drawPencil(random: Random): Drawing[] {
    const eraserEnd: Point = [172, 357];
    const point: Point = [330, 343];
    const along = (t: number) => lerp(eraserEnd, point, t);
    const thickness = 12;
    const eraser = band(eraserEnd, along(0.07), thickness);
    const ferrule = band(along(0.07), along(0.13), thickness);
    const barrel = band(along(0.13), along(0.86), thickness);
    const cone = band(along(0.86), along(0.945), thickness, 4.6);
    const lead = band(along(0.945), point, 4.6, 0.4);
    const [topStart, topEnd, bottomEnd, bottomStart] = barrel;
    const lowerFacet = [
        lerp(topStart, bottomStart, 0.66),
        lerp(topEnd, bottomEnd, 0.66),
        bottomEnd,
        bottomStart,
    ];
    const ferruleRidges = [0.09, 0.11].map((t) => {
        const [ridgeTop, , , ridgeBottom] = band(along(t), along(t + 0.01), thickness);
        return stroke(ridgeTop, ridgeBottom, random, 0.2);
    });
    const shadow = offsetPolygon(band(eraserEnd, along(0.93), 5), 3, 9);
    return [
        lines("shade", hatch(shadow, random, { angle: 40, spacing: 1.9, gap: 0.03, bend: 0.2 })),
        crispShape(eraser, random, { outline: "ink" }),
        crispShape(ferrule, random, { outline: "ink" }),
        lines("line", ...ferruleRidges),
        crispShape(barrel, random, {
            outline: "ink",
            hatches: [{ tone: "shade", angle: -5, spacing: 1.7, gap: 0.04, region: lowerFacet }],
        }),
        lines(
            "soft",
            stroke(lerp(topStart, bottomStart, 0.33), lerp(topEnd, bottomEnd, 0.33), random, 0.3),
            stroke(lerp(topStart, bottomStart, 0.66), lerp(topEnd, bottomEnd, 0.66), random, 0.3),
        ),
        crispShape(cone, random, { outline: "ink" }),
        crispShape(lead, random, {
            outline: "ink",
            hatches: [{ tone: "ink", angle: 80, spacing: 0.9, gap: 0, bend: 0, trim: 0 }],
        }),
    ];
}

function drawStampPad(random: Random): Drawing[] {
    const tin = placeAll(STAMP_PAD, rect(-38, -16, 38, 16));
    const rim = placeAll(STAMP_PAD, rect(-34, -12, 34, 12));
    const pad = placeAll(STAMP_PAD, rect(-31, -9, 31, 9));
    return [
        shadowStrip(STAMP_PAD, 38, 16, 4, random),
        crispShape(tin, random, { outline: "ink" }),
        crispShape(rim, random, { outline: "soft" }),
        crispShape(pad, random, {
            outline: "line",
            hatches: [{ tone: "dark", angle: 45, spacing: 2, gap: 0.03, bend: 0.3 }],
        }),
    ];
}

function drawRubberStamp(random: Random): Drawing[] {
    const die = placeAll(RUBBER_STAMP, rect(-37, -13, -33, 13));
    const mount = placeAll(RUBBER_STAMP, rect(-33, -13, -19, 13));
    const collar = placeAll(RUBBER_STAMP, rect(-19, -8, -11, 8));
    const neck = placeAll(RUBBER_STAMP, rect(-11, -4.5, 12, 4.5));
    const knob = placeAll(RUBBER_STAMP, ellipse(22, 0, 13, 11, 18));
    const highlight = placeAll(RUBBER_STAMP, ellipse(18, -3, 5, 3.5, 10).slice(4, 9));
    return [
        shadowStrip({ ...RUBBER_STAMP, centre: place(RUBBER_STAMP, [-2, 0]) }, 35, 11, 4, random),
        crispShape(neck, random, { outline: "ink" }),
        crispShape(collar, random, { outline: "ink" }),
        crispShape(mount, random, {
            outline: "ink",
            hatches: [
                {
                    tone: "shade",
                    angle: 8,
                    spacing: 1.7,
                    gap: 0.05,
                    region: placeAll(RUBBER_STAMP, rect(-33, 6, -19, 13)),
                },
            ],
        }),
        crispShape(die, random, {
            outline: "ink",
            hatches: [{ tone: "dark", angle: 8, spacing: 1.3, gap: 0, bend: 0.1 }],
        }),
        crispShape(knob, random, { smooth: true, outline: "ink" }),
        lines("soft", pencilLine(highlight, random, { smooth: true, passes: 1, amplitude: 0.3 })),
    ];
}

function drawBugProof(): Drawing[] {
    const random = seededRandom(8405);
    return [
        ...drawDeskBoards(random),
        ...drawBookShelf(random),
        ...drawSheet(FAILING_SHEET, random),
        ...drawSheet(PASSING_SHEET, random),
        ...drawFixArrow(random),
        ...drawPencil(random),
        ...drawStampPad(random),
        ...drawRubberStamp(random),
    ];
}

export const BUG_PROOF_DRAWING: Drawing[] = drawBugProof();
