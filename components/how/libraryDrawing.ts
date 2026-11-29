import { lines, shape } from "@/components/redesign/sketch/shape";
import {
    between,
    type Drawing,
    hatch,
    lerp,
    pencilLine,
    type Point,
    type Random,
    toPath,
} from "@/components/redesign/sketch/sketch";
import { seededRandom } from "@/lib/seededRandom";

export const SCENE_WIDTH = 1200;
export const SCENE_HEIGHT = 510;

const VANISHING_POINT: Point = [600, 215];

const SHELF_ROWS = 5;
const CORNICE = 0.055;
const PLINTH = 0.945;
const BOARD = 0.014;
const UPRIGHT = 0.007;

type ShelfFace = { nearTop: Point; nearBottom: Point; farTop: Point; farBottom: Point };

type Bookcase = { face: ShelfFace; bays: number; endPanelWidth: number; seed: number };

const towardVanishingPoint = (point: Point, depth: number) => lerp(point, VANISHING_POINT, depth);

function recedingFace(nearX: number, top: number, bottom: number, farX: number): ShelfFace {
    const depth = (farX - nearX) / (VANISHING_POINT[0] - nearX);
    const nearTop: Point = [nearX, top];
    const nearBottom: Point = [nearX, bottom];
    return {
        nearTop,
        nearBottom,
        farTop: towardVanishingPoint(nearTop, depth),
        farBottom: towardVanishingPoint(nearBottom, depth),
    };
}

function facingFace(left: number, right: number, top: number, bottom: number): ShelfFace {
    return {
        nearTop: [left, top],
        nearBottom: [left, bottom],
        farTop: [right, top],
        farBottom: [right, bottom],
    };
}

function mirrored(face: ShelfFace): ShelfFace {
    const flip = ([x, y]: Point): Point => [SCENE_WIDTH - x, y];
    return {
        nearTop: flip(face.nearTop),
        nearBottom: flip(face.nearBottom),
        farTop: flip(face.farTop),
        farBottom: flip(face.farBottom),
    };
}

function foreshorten(face: ShelfFace, along: number) {
    const shrink = (face.farBottom[1] - face.farTop[1]) / (face.nearBottom[1] - face.nearTop[1]);
    if (Math.abs(1 - shrink) < 0.001) return along;
    return (1 - 1 / (1 + along * (1 / shrink - 1))) / (1 - shrink);
}

function pointOnFace(face: ShelfFace, along: number, down: number): Point {
    return lerp(
        lerp(face.nearTop, face.nearBottom, down),
        lerp(face.farTop, face.farBottom, down),
        foreshorten(face, along),
    );
}

function rule(from: Point, to: Point, random: Random, amplitude = 0.5) {
    return pencilLine([from, to], random, { passes: 1, amplitude, reach: 2 });
}

function drawEndPanel({ face, endPanelWidth }: Bookcase, random: Random): Drawing[] {
    if (endPanelWidth === 0) return [];
    const [nearX, top] = face.nearTop;
    const bottom = face.nearBottom[1];
    const outward = face.farTop[0] > nearX ? -1 : 1;
    const outerX = nearX + outward * endPanelWidth;
    const height = bottom - top;
    const plateInset = endPanelWidth * 0.24;
    const plateTop = top + height * 0.2;
    const plateBottom = plateTop + endPanelWidth * 0.62;
    const plateLeft = Math.min(nearX, outerX) + plateInset;
    const plateRight = Math.max(nearX, outerX) - plateInset;
    const plateLine = (down: number) =>
        rule(
            [plateLeft + plateInset * 0.5, plateTop + (plateBottom - plateTop) * down],
            [plateRight - plateInset * 0.5, plateTop + (plateBottom - plateTop) * down],
            random,
            0.3,
        );
    return [
        shape(
            [
                [outerX, top],
                [nearX, top],
                [nearX, bottom],
                [outerX, bottom],
            ],
            random,
            {
                outline: "ink",
                passes: 3,
                hatches: [
                    { tone: "hatch", angle: 82, spacing: 4.5, gap: 0.12 },
                    { tone: "hatch", angle: 101, spacing: 8, gap: 0.4, bend: 1.4 },
                    { tone: "soft", angle: 34, spacing: 13, gap: 0.55, bend: 1.8 },
                ],
            },
        ),
        shape(
            [
                [plateLeft, plateTop],
                [plateRight, plateTop],
                [plateRight, plateBottom],
                [plateLeft, plateBottom],
            ],
            random,
            { outline: "line", passes: 1 },
        ),
        lines("soft", plateLine(0.36), plateLine(0.66)),
    ];
}

function drawFrame({ face, bays }: Bookcase, random: Random): Drawing[] {
    const across = (down: number) =>
        rule(pointOnFace(face, 0, down), pointOnFace(face, 1, down), random);
    const upright = (along: number) =>
        rule(pointOnFace(face, along, CORNICE), pointOnFace(face, along, PLINTH), random);
    const uprights: string[] = [];
    for (let bay = 1; bay < bays; bay++) {
        uprights.push(upright(bay / bays - UPRIGHT), upright(bay / bays + UPRIGHT));
    }
    const boards: string[] = [];
    for (let row = 1; row < SHELF_ROWS; row++) {
        const down = CORNICE + ((PLINTH - CORNICE) * row) / SHELF_ROWS;
        boards.push(across(down), across(down + BOARD));
    }
    const region = (fromAlong: number, toAlong: number, fromDown: number, toDown: number) => [
        pointOnFace(face, fromAlong, fromDown),
        pointOnFace(face, toAlong, fromDown),
        pointOnFace(face, toAlong, toDown),
        pointOnFace(face, fromAlong, toDown),
    ];
    const rowHeight = (PLINTH - CORNICE) / SHELF_ROWS;
    const shelfShadows = Array.from({ length: SHELF_ROWS }, (_, row) => {
        const ceiling = CORNICE + rowHeight * row + (row === 0 ? 0 : BOARD);
        return hatch(region(0, 1, ceiling, ceiling + rowHeight * 0.2), random, {
            angle: between(random, 80, 100),
            spacing: 3.4,
            gap: 0.22,
            trim: 3,
            bend: 0.5,
        });
    });
    const recedes = face.farBottom[1] - face.farTop[1] < face.nearBottom[1] - face.nearTop[1];
    const depthShade = recedes
        ? hatch(region(0.6, 1, CORNICE, PLINTH), random, {
              angle: 63,
              spacing: 6.5,
              gap: 0.3,
              trim: 6,
              bend: 1.2,
          })
        : "";
    const trims = [
        hatch(region(0, 1, 0, CORNICE), random, { angle: 58, spacing: 5, gap: 0.3, bend: 0.4 }),
        hatch(region(0, 1, PLINTH, 1), random, { angle: 122, spacing: 4, gap: 0.2, bend: 0.4 }),
    ];
    const construction = recedes
        ? [face.farTop, face.farBottom, face.nearTop, face.nearBottom].map((corner, index) =>
              index < 2
                  ? rule(corner, towardVanishingPoint(corner, between(random, 0.12, 0.3)), random)
                  : rule(
                        towardVanishingPoint(corner, between(random, -0.05, -0.02)),
                        corner,
                        random,
                    ),
          )
        : [];
    return [
        shape([face.nearTop, face.farTop, face.farBottom, face.nearBottom], random, {
            outline: "ink",
            passes: 3,
        }),
        lines("hatch", ...shelfShadows, depthShade, ...trims),
        lines("soft", ...construction),
        lines("line", across(CORNICE), across(PLINTH), ...uprights),
        lines("line", ...boards),
    ];
}

function drawFloorShadow({ face, endPanelWidth }: Bookcase, random: Random): Drawing {
    const [nearX, nearY] = face.nearBottom;
    const outward = face.farBottom[0] > nearX ? -1 : 1;
    const footprint: Point[] = [
        [nearX + outward * endPanelWidth, nearY],
        face.nearBottom,
        face.farBottom,
    ];
    const reach = (face.nearBottom[1] - face.nearTop[1]) * 0.06;
    const farReach = (face.farBottom[1] - face.farTop[1]) * 0.06;
    const cast: Point[] = [
        [face.farBottom[0], face.farBottom[1] + farReach],
        [nearX, nearY + reach],
        [nearX + outward * endPanelWidth, nearY + reach],
    ];
    const shadow = [...footprint, ...cast];
    return lines(
        "shade",
        hatch(shadow, random, { angle: 4, spacing: 2.8, gap: 0.14, trim: 5, bend: 0.9 }),
        hatch(shadow, random, { angle: -28, spacing: 7, gap: 0.4, trim: 4, bend: 1.2 }),
    );
}

function drawShelfRow({ face, bays }: Bookcase, row: number, random: Random): Drawing {
    const rowHeight = (PLINTH - CORNICE) / SHELF_ROWS;
    const ceiling = CORNICE + rowHeight * row + (row === 0 ? 0 : BOARD);
    const floor = CORNICE + rowHeight * (row + 1);
    const bayWidth = 1 / bays;
    const outlines: string[] = [];
    const spines: string[] = [];
    const labels: string[] = [];
    const retraces: string[] = [];

    for (let bay = 0; bay < bays; bay++) {
        const bayEnd = (bay + 1) * bayWidth - UPRIGHT * 2;
        let cursor = bay * bayWidth + UPRIGHT * 2;
        while (cursor < bayEnd) {
            if (random() < 0.07) {
                cursor += bayWidth * between(random, 0.05, 0.13);
                continue;
            }
            const width = bayWidth * between(random, 0.045, 0.1);
            const end = cursor + width;
            if (end > bayEnd) break;
            const top = floor - (floor - ceiling) * between(random, 0.56, 0.93);
            const room = bayEnd - end;
            const lean = random() < 0.08 && room > width ? width * between(random, 0.35, 0.7) : 0;
            const book: Point[] = [
                pointOnFace(face, cursor, floor),
                pointOnFace(face, cursor + lean, top),
                pointOnFace(face, end + lean, top),
                pointOnFace(face, end, floor),
            ];
            outlines.push(toPath(book));
            if (random() < 0.42) {
                const [foot, head] = random() < 0.5 ? [book[0], book[1]] : [book[3], book[2]];
                const drift = between(random, -0.9, 0.9);
                retraces.push(
                    toPath([
                        [foot[0] + drift, foot[1]],
                        lerp(
                            [foot[0] + drift, foot[1]],
                            [head[0] - drift * 0.4, head[1]],
                            between(random, 0.85, 1.18),
                        ),
                    ]),
                );
            }
            const marking = random();
            if (marking < 0.2) {
                spines.push(
                    hatch(book, random, {
                        angle: between(random, 62, 118),
                        spacing: 2.6,
                        gap: 0.04,
                        trim: 0.6,
                        bend: 0.3,
                    }),
                );
            } else if (marking < 0.5 && lean === 0) {
                const band = top + (floor - top) * between(random, 0.16, 0.34);
                labels.push(
                    toPath([pointOnFace(face, cursor, band), pointOnFace(face, end, band)]),
                );
            }
            cursor = end + lean;
        }
    }

    return {
        strokes: [
            { tone: "line", d: outlines.join("") },
            { tone: "shade", d: spines.join("") },
            { tone: "soft", d: labels.join("") + retraces.join("") },
        ],
    };
}

function drawBookcase(bookcase: Bookcase): Drawing[] {
    const random = seededRandom(bookcase.seed);
    return [
        drawFloorShadow(bookcase, random),
        ...drawEndPanel(bookcase, random),
        ...drawFrame(bookcase, random),
        ...Array.from({ length: SHELF_ROWS }, (_, row) => drawShelfRow(bookcase, row, random)),
    ];
}

function drawFloor(): Drawing[] {
    const random = seededRandom(4107);
    const aisles = [-420, -60, 300, 900, 1260, 1620].map((x) =>
        rule([x, SCENE_HEIGHT], towardVanishingPoint([x, SCENE_HEIGHT], 0.58), random, 0.7),
    );
    const boards = [0, 0.2, 0.36, 0.48, 0.58].map((depth) => {
        const y = SCENE_HEIGHT - (SCENE_HEIGHT - VANISHING_POINT[1]) * depth - 6;
        return rule([-20, y], [SCENE_WIDTH + 20, y], random, 0.7);
    });
    const fineAisles = Array.from({ length: 22 }, (_, index) => {
        const x = -700 + index * 124 + between(random, -24, 24);
        const from = between(random, 0, 0.2);
        return rule(
            towardVanishingPoint([x, SCENE_HEIGHT], from),
            towardVanishingPoint([x, SCENE_HEIGHT], from + between(random, 0.18, 0.4)),
            random,
            0.6,
        );
    });
    const scuffs = Array.from({ length: 70 }, () => {
        const depth = between(random, 0, 0.56);
        const y = SCENE_HEIGHT - (SCENE_HEIGHT - VANISHING_POINT[1]) * depth - 4;
        const x = between(random, 0, SCENE_WIDTH);
        const length = between(random, 14, 60) * (1 - depth * 0.7);
        return rule([x, y], [x + length, y + between(random, -1.2, 1.2)], random, 0.5);
    });
    return [lines("soft", ...aisles), lines("hatch", ...boards, ...fineAisles, ...scuffs)];
}

const OUTER_FACE = recedingFace(70, 14, 490, 240);
const INNER_FACE = recedingFace(292, 92, 420, 428);

const CENTRE_BOOKCASE: Bookcase = {
    face: facingFace(462, 738, 132, 340),
    bays: 3,
    endPanelWidth: 0,
    seed: 5101,
};

export const LIBRARY_FLOOR = drawFloor();

export const LIBRARY_BOOKCASES: Drawing[][] = [
    CENTRE_BOOKCASE,
    { face: INNER_FACE, bays: 3, endPanelWidth: 40, seed: 5102 },
    { face: mirrored(INNER_FACE), bays: 3, endPanelWidth: 40, seed: 5103 },
    { face: OUTER_FACE, bays: 4, endPanelWidth: 58, seed: 5104 },
    { face: mirrored(OUTER_FACE), bays: 4, endPanelWidth: 58, seed: 5105 },
].map(drawBookcase);
