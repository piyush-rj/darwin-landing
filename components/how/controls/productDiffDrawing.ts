import { lines } from "@/components/redesign/sketch/shape";
import {
    between,
    type Drawing,
    ellipse,
    grain,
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

type ScreenVersion = "before" | "after";

const PANEL_SIZE = 400;
const SCREEN_WIDTH = 160;
const SCREEN_HEIGHT = 212;
const SCREEN_TOP = 84;
const BEFORE_LEFT = 24;
const AFTER_LEFT = 206;
const DESK_Y = SCREEN_TOP + SCREEN_HEIGHT;
const TITLE_BAR_HEIGHT = 18;
const NAV_BOTTOM = 32;
const SIDEBAR_WIDTH = 26;
const MAIN_LEFT = 32;
const MAIN_RIGHT = 150;
const FOOTER_TOP = 198;
const BUTTON_TOP = 118;
const BUTTON_HEIGHT = 22;
const SCREEN_SEED = 977;
const SHELF_Y = 46;
const COURSE_HEIGHT = 26;
const FIRST_COURSE_Y = 24;
const SKIRTING_Y = DESK_Y - 12;
const LABEL_COURSE = 1;
const LABEL_CLEARINGS: [from: number, to: number][] = [
    [16, 86],
    [134, 252],
    [320, 384],
];

const rect = (x0: number, y0: number, x1: number, y1: number): Point[] => [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
];

const ring = (cx: number, cy: number, radius: number) =>
    toPath(ellipse(cx, cy, radius, radius, 10), true);

const segment = (from: Point, to: Point) => toPath([from, to]);

function stroke(points: Point[], random: Random, tone: Tone = "line", passes = 1) {
    return lines(tone, pencilLine(points, random, { passes, amplitude: 0.35, reach: 1 }));
}

function panel(points: Point[], random: Random, tone: Tone = "line", passes = 1): Drawing {
    return {
        fill: toPath(points, true),
        strokes: [
            {
                tone,
                d: pencilLine(points, random, { closed: true, passes, amplitude: 0.35, reach: 1 }),
            },
        ],
    };
}

function blank(points: Point[]): Drawing {
    return { fill: toPath(points, true), strokes: [] };
}

function shadeStrip(region: Point[], random: Random, angle = 0, tone: Tone = "shade") {
    return lines(tone, hatch(region, random, { angle, spacing: 1.8, gap: 0.03, bend: 0.2 }));
}

function textDashes(x0: number, x1: number, y: number, random: Random, tone: Tone = "line") {
    const dashes: string[] = [];
    let cursor = x0;
    while (cursor < x1 - 5) {
        const end = Math.min(x1, cursor + between(random, 9, 28));
        dashes.push(
            pencilLine(
                [
                    [cursor, y],
                    [end, y],
                ],
                random,
                { passes: 1, amplitude: 0.4, reach: 0 },
            ),
        );
        cursor = end + between(random, 4, 6);
    }
    return lines(tone, ...dashes);
}

function roundedBox(x0: number, y0: number, x1: number, y1: number, radius: number): Point[] {
    const corner = (cx: number, cy: number, startAngle: number): Point[] =>
        [0, 1, 2].map((step): Point => {
            const angle = startAngle + (step / 2) * (Math.PI / 2);
            return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
        });
    return [
        ...corner(x0 + radius, y0 + radius, Math.PI),
        ...corner(x1 - radius, y0 + radius, Math.PI * 1.5),
        ...corner(x1 - radius, y1 - radius, 0),
        ...corner(x0 + radius, y1 - radius, Math.PI / 2),
    ];
}

function along(from: Point, to: Point, t: number, offset = 0): Point {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
    const [x, y] = lerp(from, to, t);
    return [x - ((to[1] - from[1]) / length) * offset, y + ((to[0] - from[0]) / length) * offset];
}

function blockWall(random: Random): Drawing[] {
    const block = 64;
    const courses: string[] = [];
    const joints: string[] = [];
    for (let row = -1; FIRST_COURSE_Y + row * COURSE_HEIGHT < SKIRTING_Y; row += 1) {
        const top = FIRST_COURSE_Y + row * COURSE_HEIGHT;
        const bottom = Math.min(SKIRTING_Y, top + COURSE_HEIGHT);
        if (top > 0) {
            courses.push(
                pencilLine(
                    [
                        [0, top],
                        [PANEL_SIZE, top],
                    ],
                    random,
                    { passes: 1, amplitude: 0.4, reach: 0 },
                ),
            );
        }
        const shift = row % 2 === 0 ? 14 : 14 + block / 2;
        for (let x = shift; x < PANEL_SIZE; x += block) {
            const crossesLabel =
                row === LABEL_COURSE && LABEL_CLEARINGS.some(([from, to]) => x > from && x < to);
            if (crossesLabel) continue;
            joints.push(segment([x, top], [x + between(random, -0.6, 0.6), bottom]));
        }
    }
    const wall = rect(0, 0, PANEL_SIZE, SKIRTING_Y);
    return [
        lines("soft", ...courses, ...joints),
        lines("grain", grain(wall, random, { density: 0.07, size: 3 })),
        stroke(
            [
                [0, SKIRTING_Y],
                [PANEL_SIZE, SKIRTING_Y],
            ],
            random,
            "line",
        ),
    ];
}

function bookShelf(random: Random): Drawing[] {
    const books: Drawing[] = [];
    const bands: string[] = [];
    let x = 5;
    while (x < 384) {
        const width = between(random, 7, 13);
        const height = between(random, 11, 19);
        const lean = random() < 0.12 ? between(random, 2, 4) : 0;
        const spine: Point[] = [
            [x, SHELF_Y],
            [x + lean, SHELF_Y - height],
            [x + lean + width, SHELF_Y - height],
            [x + width, SHELF_Y],
        ];
        books.push(panel(spine, random, "soft"));
        if (random() < 0.45) {
            const t = between(random, 0.25, 0.4);
            bands.push(segment(lerp(spine[1], spine[0], t), lerp(spine[2], spine[3], t)));
        }
        x += width + lean + (random() < 0.14 ? between(random, 8, 16) : 0.5);
    }
    const plank = rect(-2, SHELF_Y, PANEL_SIZE + 2, SHELF_Y + 4);
    return [
        ...books,
        lines("soft", ...bands),
        panel(plank, random, "line"),
        shadeStrip(rect(0, SHELF_Y + 4, PANEL_SIZE, SHELF_Y + 6.5), random),
    ];
}

function deskBoards(random: Random): Drawing[] {
    const seamYs = [DESK_Y + 30, DESK_Y + 62, DESK_Y + 92];
    const seams = seamYs.map((y) =>
        pencilLine(
            [
                [0, y],
                [PANEL_SIZE, y],
            ],
            random,
            { passes: 1, amplitude: 0.4, reach: 0 },
        ),
    );
    const boardEnds = [DESK_Y, ...seamYs].flatMap((top, row) => {
        const bottom = seamYs[row] ?? PANEL_SIZE;
        return [0, 1].map((index) => {
            const x = 70 + row * 96 + index * 190 - (row > 1 ? 230 : 0);
            return segment([x, top], [x, bottom]);
        });
    });
    const desk = rect(0, DESK_Y, PANEL_SIZE, PANEL_SIZE);
    return [
        blank(desk),
        lines("soft", ...seams, ...boardEnds),
        lines("grain", grain(desk, random, { density: 0.1, size: 4 })),
        stroke(
            [
                [0, DESK_Y],
                [PANEL_SIZE, DESK_Y],
            ],
            random,
            "line",
        ),
    ];
}

function titleBar(left: number, random: Random): Drawing[] {
    const right = left + SCREEN_WIDTH;
    const barBottom = SCREEN_TOP + TITLE_BAR_HEIGHT;
    const lockX = left + 44;
    const lockY = SCREEN_TOP + 8.4;
    const rings = [0, 1, 2].map((index) => ring(left + 10 + index * 8.5, SCREEN_TOP + 9, 2.6));
    const field = roundedBox(left + 40, SCREEN_TOP + 4.5, right - 9, SCREEN_TOP + 13.5, 3);
    return [
        stroke(
            [
                [left, barBottom],
                [right, barBottom],
            ],
            random,
            "line",
        ),
        lines("line", ...rings),
        panel(field, random, "soft"),
        lines(
            "line",
            toPath(rect(lockX, lockY, lockX + 4, lockY + 3.2), true),
            toPath([
                [lockX + 0.8, lockY],
                [lockX + 0.9, lockY - 1.8],
                [lockX + 3.1, lockY - 1.8],
                [lockX + 3.2, lockY],
            ]),
        ),
        textDashes(left + 53, right - 40, SCREEN_TOP + 9.2, random, "soft"),
    ];
}

function navRow(left: number, random: Random): Drawing[] {
    const right = left + SCREEN_WIDTH;
    const y = SCREEN_TOP + TITLE_BAR_HEIGHT;
    const logo = rect(left + 6, y + 3.5, left + 13, y + 10.5);
    const tabs = [0, 1, 2].map((index) => {
        const x = left + MAIN_LEFT + index * 25;
        const tab = roundedBox(x, y + 3, x + 20, y + 11, 2.5);
        return panel(tab, random, index === 0 ? "line" : "soft");
    });
    return [
        stroke(
            [
                [left, SCREEN_TOP + NAV_BOTTOM],
                [right, SCREEN_TOP + NAV_BOTTOM],
            ],
            random,
            "line",
        ),
        panel(logo, random, "line"),
        shadeStrip(logo, random, 45, "dark"),
        ...tabs,
        lines("line", ring(right - 10, y + 7, 3.2)),
    ];
}

function sidebar(left: number, random: Random): Drawing[] {
    const top = SCREEN_TOP + NAV_BOTTOM;
    const bottom = SCREEN_TOP + FOOTER_TOP;
    const dividerX = left + SIDEBAR_WIDTH;
    const marks = Array.from({ length: 6 }, (_, index) => {
        const y = top + 14 + index * 24;
        return [
            toPath(rect(left + 5, y - 3, left + 11, y + 3), true),
            segment([left + 14, y], [left + 22 - (index % 2) * 2, y]),
        ];
    }).flat();
    return [
        stroke(
            [
                [dividerX, top],
                [dividerX, bottom],
            ],
            random,
            "line",
        ),
        panel(roundedBox(left + 2.5, top + 7, left + 24, top + 21, 2), random, "soft"),
        lines("line", ...marks),
    ];
}

function picturePlaceholder(left: number, random: Random): Drawing[] {
    const x0 = left + MAIN_LEFT;
    const x1 = left + MAIN_RIGHT;
    const y0 = SCREEN_TOP + 38;
    const y1 = SCREEN_TOP + 86;
    const farRidge: Point[] = [
        [x0, y0 + 30],
        [x0 + 22, y0 + 20],
        [x0 + 44, y0 + 28],
        [x0 + 70, y0 + 15],
        [x0 + 96, y0 + 27],
        [x1, y0 + 21],
    ];
    const nearRidge: Point[] = [
        [x0, y0 + 38],
        [x0 + 30, y0 + 31],
        [x0 + 58, y0 + 39],
        [x0 + 86, y0 + 32],
        [x1, y0 + 40],
    ];
    const nearHills: Point[] = [...nearRidge, [x1, y1], [x0, y1]];
    const pine = (x: number, groundY: number, size: number) => [
        toPath(
            [
                [x, groundY - size * 3],
                [x + size, groundY - size * 0.6],
                [x - size, groundY - size * 0.6],
            ],
            true,
        ),
        segment([x, groundY - size * 0.6], [x, groundY]),
    ];
    const cloud: Point[] = [
        [x0 + 12, y0 + 13],
        [x0 + 18, y0 + 9.6],
        [x0 + 25, y0 + 10.6],
        [x0 + 30, y0 + 8.6],
        [x0 + 38, y0 + 13],
        [x0 + 25, y0 + 14],
    ];
    return [
        panel(rect(x0, y0, x1, y1), random, "line"),
        stroke(farRidge, random, "soft"),
        lines("hatch", hatch(nearHills, random, { angle: 62, spacing: 3.6, gap: 0.1, bend: 0.3 })),
        stroke(nearRidge, random, "line"),
        lines(
            "line",
            ring(x1 - 18, y0 + 12, 5.5),
            ...pine(x0 + 18, y0 + 45, 4.6),
            ...pine(x0 + 31, y0 + 46, 3.4),
            ...pine(x0 + 100, y0 + 45, 4),
        ),
        lines(
            "soft",
            pencilLine(cloud, random, { closed: true, smooth: true, passes: 1, amplitude: 0.2 }),
        ),
    ];
}

function cardGrid(left: number, random: Random): Drawing[] {
    const top = SCREEN_TOP + 148;
    return [0, 1, 2].flatMap((index) => {
        const x = left + MAIN_LEFT + index * 41;
        return [
            panel(rect(x, top, x + 36, top + 28), random, "line"),
            lines(
                "soft",
                segment([x, top + 13], [x + 36, top + 13]),
                segment([x + 5, top + 19], [x + 30, top + 19]),
                segment([x + 5, top + 23.5], [x + 20, top + 23.5]),
            ),
        ];
    });
}

function listRows(left: number, random: Random): Drawing[] {
    const x0 = left + MAIN_LEFT;
    const x1 = left + MAIN_RIGHT;
    return [183, 191].flatMap((offset, index) => {
        const y = SCREEN_TOP + offset;
        return [
            lines("line", toPath(rect(x0, y - 2.5, x0 + 5, y + 2.5), true)),
            textDashes(x0 + 9, x1 - 10 - index * 22, y, random, "soft"),
        ];
    });
}

function footerBar(left: number, random: Random): Drawing[] {
    const right = left + SCREEN_WIDTH;
    const top = SCREEN_TOP + FOOTER_TOP;
    return [
        stroke(
            [
                [left, top],
                [right, top],
            ],
            random,
            "line",
        ),
        textDashes(left + 8, left + 60, top + 7, random, "soft"),
        lines("line", ...[0, 1, 2].map((index) => ring(right - 11 - index * 9, top + 7, 2.3))),
    ];
}

function actionButton(left: number, version: ScreenVersion, random: Random): Drawing[] {
    const x0 = left + MAIN_LEFT;
    const x1 = left + MAIN_RIGHT;
    const top = SCREEN_TOP + BUTTON_TOP;
    const bottom = top + BUTTON_HEIGHT;
    if (version === "before") {
        return [
            panel(roundedBox(x0, top + 4, x0 + 40, bottom - 4, 3), random, "line"),
            lines("soft", segment([x0 + 9, top + 11], [x0 + 31, top + 11])),
        ];
    }
    const wide = roundedBox(x0, top, x1, bottom, 4);
    return [
        blank(wide),
        lines("dark", hatch(wide, random, { angle: 52, spacing: 0.85, gap: 0, bend: 0.2 })),
        blank(roundedBox(x0 + 10, top + 8.6, x0 + 46, top + 13.4, 2)),
        stroke([...wide, wide[0]], random, "ink", 2),
    ];
}

function drawScreen(left: number, version: ScreenVersion, random: Random): Drawing[] {
    const screenRandom = seededRandom(SCREEN_SEED);
    const right = left + SCREEN_WIDTH;
    const x0 = left + MAIN_LEFT;
    const x1 = left + MAIN_RIGHT;
    const y = (offset: number) => SCREEN_TOP + offset;
    return [
        shadeStrip(rect(right, SCREEN_TOP + 5, right + 5, DESK_Y), screenRandom, 90),
        shadeStrip(rect(left + 5, DESK_Y + 1, right + 5, DESK_Y + 5), screenRandom),
        panel(rect(left, SCREEN_TOP, right, DESK_Y), screenRandom, "ink", 2),
        ...titleBar(left, screenRandom),
        ...navRow(left, screenRandom),
        ...sidebar(left, screenRandom),
        ...picturePlaceholder(left, screenRandom),
        textDashes(x0, x1 - 42, y(94), screenRandom, "ink"),
        textDashes(x0, x1, y(102), screenRandom, "soft"),
        textDashes(x0, x1 - 24, y(110), screenRandom, "soft"),
        ...actionButton(left, version, random),
        ...cardGrid(left, screenRandom),
        ...listRows(left, screenRandom),
        ...footerBar(left, screenRandom),
    ];
}

function commentPin(tip: Point, random: Random): Drawing[] {
    const radius = 15;
    const [tipX, tipY] = tip;
    const headY = tipY - radius * 2.1;
    const arcPoint = (degrees: number, reach: number): Point => {
        const angle = (degrees * Math.PI) / 180;
        return [tipX + Math.cos(angle) * reach, headY + Math.sin(angle) * reach];
    };
    const teardropAt = (reach: number, tipLift: number): Point[] => [
        ...Array.from({ length: 13 }, (_, index) => arcPoint(130 + (index / 12) * 280, reach)),
        [tipX, tipY - tipLift],
    ];
    const teardrop = teardropAt(radius, 0);
    const hole = ellipse(tipX, headY, 5.6, 5.6, 12);
    return [
        blank(teardropAt(radius + 2.5, 5)),
        blank(teardrop),
        lines("shade", hatch(teardrop, random, { angle: -38, spacing: 1.9, gap: 0.02, bend: 0.2 })),
        stroke([...teardrop, teardrop[0]], random, "ink", 2),
        panel(hole, random, "ink"),
    ];
}

function commentBubble(pinTip: Point, random: Random): Drawing[] {
    const x0 = 250;
    const x1 = 371;
    const y0 = pinTip[1] + 19;
    const y1 = y0 + 51;
    const body = roundedBox(x0, y0, x1, y1, 7);
    const tail: Point[] = [
        [pinTip[0] + 4, y0 + 2],
        [pinTip[0] + 3, pinTip[1] + 8],
        [pinTip[0] + 21, y0 + 2],
    ];
    const faceX = x0 + 17;
    const faceY = y0 + 17;
    const arrowX = x1 - 8;
    const arrowY = y0 + 38;
    return [
        shadeStrip(rect(x0 + 6, y1, x1 + 2, y1 + 3.5), random),
        shadeStrip(rect(x1, y0 + 8, x1 + 3.5, y1 + 2), random, 90),
        panel(body, random, "ink", 2),
        blank(tail),
        stroke(tail, random, "ink", 2),
        lines(
            "line",
            ring(faceX, faceY, 7.5),
            ring(faceX - 2.6, faceY - 1, 0.7),
            ring(faceX + 2.6, faceY - 1, 0.7),
            toPath([
                [faceX - 3, faceY + 2.6],
                [faceX, faceY + 4.4],
                [faceX + 3, faceY + 2.6],
            ]),
        ),
        textDashes(x0 + 31, x0 + 68, y0 + 10, random, "ink"),
        textDashes(x0 + 31, x1 - 10, y0 + 18.5, random, "line"),
        textDashes(x0 + 31, x1 - 30, y0 + 26.5, random, "line"),
        panel(roundedBox(x0 + 9, y0 + 36, x1 - 26, y0 + 46, 4), random, "soft"),
        lines(
            "line",
            toPath([
                [arrowX, arrowY + 6],
                [arrowX - 0.6, arrowY + 1.8],
                [arrowX - 4, arrowY],
                [arrowX - 13, arrowY],
            ]),
            toPath([
                [arrowX - 9, arrowY - 3.6],
                [arrowX - 13.4, arrowY],
                [arrowX - 9, arrowY + 3.6],
            ]),
        ),
    ];
}

function deskPencil(random: Random): Drawing[] {
    const tail: Point = [50, DESK_Y + 46];
    const tip: Point = [170, DESK_Y + 31];
    const halfWidth = 4.4;
    const at = (t: number, offset = 0) => along(tail, tip, t, offset);
    const body: Point[] = [
        at(0, -halfWidth),
        at(0.84, -halfWidth),
        at(1),
        at(0.84, halfWidth),
        at(0, halfWidth),
    ];
    const lead: Point[] = [at(0.95, -1.4), at(1), at(0.95, 1.4)];
    const shadedFacet = [at(0.12, 1.5), at(0.84, 1.5), at(0.84, halfWidth), at(0.12, halfWidth)];
    return [
        shadeStrip([at(0.02, 4), at(0.98, 1), at(0.96, 4.5), at(0.03, 8)], random, -7),
        panel(body, random, "line", 2),
        shadeStrip(shadedFacet, random, -7),
        lines(
            "line",
            segment(at(0.12, -1.5), at(0.84, -1.5)),
            segment(at(0.12, 1.5), at(0.84, 1.5)),
            segment(at(0.84, -halfWidth), at(0.84, halfWidth)),
            segment(at(0.06, -halfWidth), at(0.06, halfWidth)),
            segment(at(0.09, -halfWidth), at(0.09, halfWidth)),
            segment(at(0.12, -halfWidth), at(0.12, halfWidth)),
        ),
        lines("dark", hatch(lead, random, { angle: 83, spacing: 0.8, gap: 0, bend: 0 })),
    ];
}

function stickyNote(random: Random): Drawing[] {
    const sheet: Point[] = [
        [196, DESK_Y + 24],
        [231, DESK_Y + 20],
        [234.4, DESK_Y + 46],
        [226, DESK_Y + 55.6],
        [200, DESK_Y + 58],
    ];
    const writing = [0, 1, 2, 3].map((row) =>
        segment(
            [201.5 + row * 0.8, DESK_Y + 30 + row * 6.4],
            [227 + row * 0.8 - (row === 3 ? 13 : row * 2), DESK_Y + 27.2 + row * 6.4],
        ),
    );
    return [
        shadeStrip(
            [
                [200, DESK_Y + 58],
                [226, DESK_Y + 55.6],
                [234.4, DESK_Y + 46],
                [237.5, DESK_Y + 48.5],
                [229, DESK_Y + 59],
                [203, DESK_Y + 61.5],
            ],
            random,
            -6,
        ),
        panel(sheet, random, "line", 2),
        lines("soft", ...writing),
        lines(
            "line",
            toPath([
                [234.4, DESK_Y + 46],
                [225.4, DESK_Y + 47],
                [226, DESK_Y + 55.6],
            ]),
        ),
    ];
}

function deskEraser(random: Random): Drawing[] {
    const y = DESK_Y + 22;
    const backLeft: Point = [298, y];
    const backRight: Point = [328, y - 3];
    const frontRight: Point = [334, y + 4];
    const frontLeft: Point = [304, y + 7];
    const lowered = ([px, py]: Point): Point => [px, py + 9];
    const sleeveBack = lerp(backLeft, backRight, 0.36);
    const sleeveFront = lerp(frontLeft, frontRight, 0.36);
    const silhouette: Point[] = [
        backLeft,
        backRight,
        frontRight,
        lowered(frontRight),
        lowered(frontLeft),
        lowered(backLeft),
    ];
    return [
        shadeStrip(
            [lowered(frontLeft), lowered(frontRight), [339, y + 15.5], [309, y + 18.5]],
            random,
            -6,
        ),
        panel(silhouette, random, "line", 2),
        shadeStrip(
            [sleeveFront, frontRight, lowered(frontRight), lowered(sleeveFront)],
            random,
            90,
        ),
        lines(
            "line",
            toPath([backLeft, frontLeft, frontRight]),
            segment(frontLeft, lowered(frontLeft)),
            toPath([sleeveBack, sleeveFront, lowered(sleeveFront)]),
        ),
    ];
}

function deskRuler(random: Random): Drawing[] {
    const start: Point = [238, DESK_Y + 68];
    const end: Point = [370, DESK_Y + 57];
    const halfWidth = 6.5;
    const at = (t: number, offset = 0) => along(start, end, t, offset);
    const body: Point[] = [
        at(0, -halfWidth),
        at(1, -halfWidth),
        at(1, halfWidth),
        at(0, halfWidth),
    ];
    const tickCount = 24;
    const ticks = Array.from({ length: tickCount - 1 }, (_, index) => {
        const t = (index + 1) / tickCount;
        const depth = (index + 1) % 4 === 0 ? 6 : 3.2;
        return segment(at(t, -halfWidth), at(t, -halfWidth + depth));
    });
    const hole = at(0.955, 2);
    return [
        shadeStrip([at(0.01, halfWidth), at(1, halfWidth), at(1.01, 10), at(0.02, 10)], random, -5),
        panel(body, random, "line", 2),
        lines("line", ...ticks, ring(hole[0], hole[1], 2)),
        lines("soft", segment(at(0.02, 3), at(0.9, 3))),
    ];
}

function compareArrow(random: Random): Drawing {
    const y = SCREEN_TOP - 20;
    const from = BEFORE_LEFT + SCREEN_WIDTH - 44;
    const to = AFTER_LEFT + 40;
    return lines(
        "line",
        pencilLine(
            [
                [from, y],
                [to, y],
            ],
            random,
            { passes: 2, amplitude: 0.4, reach: 1 },
        ),
        pencilLine(
            [
                [to - 8, y - 5],
                [to, y],
                [to - 8, y + 5],
            ],
            random,
            { passes: 2, amplitude: 0.3, reach: 1 },
        ),
        segment([from, y - 4], [from, y + 4]),
    );
}

function drawProductDiff(): Drawing[] {
    const random = seededRandom(4127);
    const pinTip: Point = [
        AFTER_LEFT + MAIN_LEFT + 78,
        SCREEN_TOP + BUTTON_TOP + BUTTON_HEIGHT - 3,
    ];
    return [
        ...blockWall(random),
        ...bookShelf(random),
        ...deskBoards(random),
        ...drawScreen(BEFORE_LEFT, "before", random),
        ...drawScreen(AFTER_LEFT, "after", random),
        compareArrow(random),
        ...stickyNote(random),
        ...deskPencil(random),
        ...deskEraser(random),
        ...deskRuler(random),
        ...commentBubble(pinTip, random),
        ...commentPin(pinTip, random),
    ];
}

export const PRODUCT_DIFF_DRAWING: Drawing[] = drawProductDiff();

export const PRODUCT_DIFF_LABELS: SketchLabel[] = [
    { x: BEFORE_LEFT + 2, y: SCREEN_TOP - 16, text: "BEFORE", anchor: "start", size: 11 },
    {
        x: AFTER_LEFT + SCREEN_WIDTH + 6,
        y: SCREEN_TOP - 16,
        text: "AFTER",
        anchor: "end",
        size: 11,
    },
];
