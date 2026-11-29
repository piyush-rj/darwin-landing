import { lines, shape } from "@/components/redesign/sketch/shape";
import {
    between,
    type Drawing,
    hatch,
    pencilLine,
    type Point,
    type Random,
} from "@/components/redesign/sketch/sketch";

import { HORIZON, SCENE_HEIGHT, SCENE_WIDTH } from "./bridgeSpace";

const SHORELINE = HORIZON + 5;

function stroke(from: Point, to: Point, random: Random, amplitude = 0.5) {
    return pencilLine([from, to], random, { passes: 1, amplitude, reach: 2 });
}

function scribble(centre: Point, radius: number, random: Random) {
    const loops = Array.from({ length: 7 }, (_, index): Point => {
        const angle = (index / 7) * Math.PI * 2 + between(random, -0.4, 0.4);
        const reach = radius * between(random, 0.6, 1.15);
        return [centre[0] + Math.cos(angle) * reach, centre[1] + Math.sin(angle) * reach * 0.75];
    });
    return pencilLine(loops, random, { closed: true, smooth: true, passes: 2, amplitude: 0.5 });
}

export function drawSky(random: Random): Drawing[] {
    const wisps = Array.from({ length: 16 }, () => {
        const x = between(random, 60, 860);
        const y = between(random, 70, 236);
        const length = between(random, 90, 280);
        return pencilLine(
            [
                [x, y],
                [x + length * 0.5, y + between(random, -4, 4)],
                [x + length, y + between(random, -3, 3)],
            ],
            random,
            { passes: 1, amplitude: 0.7, smooth: true },
        );
    });
    const birds = Array.from({ length: 6 }, () => {
        const x = between(random, 520, 900);
        const y = between(random, 110, 200);
        const span = between(random, 4, 8);
        return pencilLine(
            [
                [x - span, y - span * 0.4],
                [x, y],
                [x + span, y - span * 0.5],
            ],
            random,
            { passes: 1, amplitude: 0.2 },
        );
    });
    return [lines("hatch", ...wisps), lines("line", ...birds)];
}

function drawBuilding(x: number, base: number, random: Random) {
    const width = between(random, 4, 11);
    const top = base - between(random, 8, 30);
    const outline = pencilLine(
        [
            [x, base],
            [x, top],
            [x + width, top],
            [x + width, base],
        ],
        random,
        { passes: 1, amplitude: 0.2 },
    );
    const windows = hatch(
        [
            [x + 1, top + 2],
            [x + width - 1, top + 2],
            [x + width - 1, base - 1],
            [x + 1, base - 1],
        ],
        random,
        { angle: 0, spacing: 2.6, gap: 0.2, trim: 0, bend: 0 },
    );
    return { outline, windows };
}

export function drawFarShore(random: Random): Drawing[] {
    const backRidge: Point[] = [
        [-20, SHORELINE],
        [-20, HORIZON - 34],
        [90, HORIZON - 46],
        [210, HORIZON - 38],
        [330, HORIZON - 52],
        [460, HORIZON - 44],
        [600, HORIZON - 30],
        [720, HORIZON - 16],
        [800, SHORELINE - 2],
        [800, SHORELINE],
    ];
    const ridge: Point[] = [
        [300, SHORELINE],
        [330, HORIZON - 12],
        [430, HORIZON - 30],
        [520, HORIZON - 46],
        [600, HORIZON - 40],
        [690, HORIZON - 24],
        [780, HORIZON - 11],
        [870, SHORELINE - 3],
        [870, SHORELINE],
    ];
    const buildings = Array.from({ length: 34 }, () =>
        drawBuilding(between(random, 300, 470), HORIZON - between(random, 4, 14), random),
    );
    const trees = Array.from({ length: 30 }, () =>
        scribble(
            [between(random, 470, 800), HORIZON - between(random, 4, 22)],
            between(random, 2.5, 5),
            random,
        ),
    );
    const mast: Point = [548, HORIZON - 44];
    const mastTop: Point = [548, HORIZON - 86];
    return [
        shape(backRidge, random, {
            outline: false,
            hatches: [{ tone: "hatch", angle: 172, spacing: 4.2, gap: 0.2, bend: 0.5 }],
        }),
        lines(
            "soft",
            pencilLine(backRidge.slice(1, -1), random, { passes: 1, amplitude: 0.6, smooth: true }),
        ),
        shape(ridge, random, {
            outline: false,
            hatches: [
                { tone: "hatch", angle: 14, spacing: 2.8, gap: 0.12, bend: 0.5 },
                { tone: "hatch", angle: 118, spacing: 5.5, gap: 0.3, bend: 0.6 },
            ],
        }),
        lines(
            "line",
            pencilLine(ridge.slice(1, -1), random, { passes: 2, amplitude: 0.6, smooth: true }),
            ...buildings.map((building) => building.outline),
        ),
        lines(
            "soft",
            ...buildings.map((building) => building.windows),
            ...trees,
            stroke([300, SHORELINE], [870, SHORELINE], random),
            stroke([850, HORIZON + 1], [SCENE_WIDTH + 20, HORIZON + 1], random),
            stroke([mast[0] - 6, mast[1]], mastTop, random, 0.2),
            stroke([mast[0] + 6, mast[1]], mastTop, random, 0.2),
            stroke(mast, [mastTop[0], mastTop[1] - 8], random, 0.2),
            stroke([mast[0] - 4, mast[1] - 16], [mast[0] + 4, mast[1] - 16], random, 0.2),
            stroke([mast[0] - 2.5, mast[1] - 28], [mast[0] + 2.5, mast[1] - 28], random, 0.2),
        ),
    ];
}

export function drawFarHeadland(random: Random): Drawing[] {
    const headland: Point[] = [
        [-20, 348],
        [-20, HORIZON - 30],
        [50, HORIZON - 36],
        [120, HORIZON - 27],
        [190, HORIZON - 20],
        [260, HORIZON - 4],
        [318, HORIZON + 9],
        [350, HORIZON + 16],
        [300, HORIZON + 24],
        [210, HORIZON + 30],
        [110, HORIZON + 38],
    ];
    const buildings = Array.from({ length: 26 }, () =>
        drawBuilding(between(random, -10, 230), HORIZON - between(random, -6, 16), random),
    );
    const trees = Array.from({ length: 22 }, () =>
        scribble(
            [between(random, 0, 300), HORIZON + between(random, 2, 26)],
            between(random, 3, 6),
            random,
        ),
    );
    const rocks = Array.from({ length: 9 }, () => {
        const x = between(random, 20, 330);
        const y = HORIZON + 22 + (330 - x) * 0.05 + between(random, -2, 4);
        return stroke(
            [x, y],
            [x + between(random, 8, 22), y + between(random, -2, 2)],
            random,
            0.5,
        );
    });
    return [
        shape(headland, random, {
            smooth: true,
            outline: "line",
            passes: 2,
            hatches: [
                { tone: "hatch", angle: 28, spacing: 3, gap: 0.14, bend: 0.6 },
                { tone: "hatch", angle: 152, spacing: 6, gap: 0.35, bend: 0.8 },
            ],
        }),
        lines("line", ...buildings.map((building) => building.outline), ...rocks),
        lines("soft", ...buildings.map((building) => building.windows), ...trees),
    ];
}

export function drawWater(random: Random): Drawing[] {
    const far: string[] = [];
    const near: string[] = [];
    for (let y = SHORELINE + 4; y < SCENE_HEIGHT; y += 2.6 + (y - HORIZON) * 0.045) {
        const closeness = (y - HORIZON) / (SCENE_HEIGHT - HORIZON);
        const bucket = closeness < 0.45 ? far : near;
        for (let x = between(random, -40, 20); x < SCENE_WIDTH;) {
            const length = between(random, 12, 40) * (0.6 + closeness * 1.8);
            if (random() < 0.5 + closeness * 0.1) {
                bucket.push(
                    stroke(
                        [x, y + between(random, -1, 1)],
                        [x + length, y + between(random, -1, 1)],
                        random,
                        0.6,
                    ),
                );
            }
            x += length + between(random, 8, 46) * (0.6 + closeness);
        }
    }
    const reflection = Array.from({ length: 16 }, (_, index) => {
        const y = 352 + index * 2.6;
        const half = between(random, 5, 16);
        const x = 428 + between(random, -4, 4);
        return stroke([x - half, y], [x + half, y], random, 0.4);
    });
    return [lines("hatch", ...far), lines("soft", ...near), lines("line", ...reflection)];
}

export function drawBluff(random: Random): Drawing[] {
    const bluff: Point[] = [
        [1176, SCENE_HEIGHT + 20],
        [1200, 574],
        [1236, 548],
        [1284, 522],
        [1336, 500],
        [1420, 482],
        [1420, SCENE_HEIGHT + 20],
    ];
    const groundAt = (x: number) => 600 - (x - 1176) * 0.5;
    const strata = Array.from({ length: 9 }, (_, index) => {
        const drop = 16 + index * 11;
        return pencilLine(
            [
                [1210 + index * 9, groundAt(1210 + index * 9) + drop],
                [1300, groundAt(1300) + drop + between(random, -4, 4)],
                [1410, groundAt(1410) + drop + between(random, -3, 5)],
            ],
            random,
            { passes: 1, amplitude: 0.9, smooth: true },
        );
    });
    const rocks = Array.from({ length: 7 }, () => {
        const x = between(random, 1230, 1380);
        const y = groundAt(x) + between(random, 14, 74);
        const size = between(random, 9, 20);
        const rock: Point[] = [
            [x, y],
            [x + size * 0.5, y - size * 0.55],
            [x + size * 1.2, y - size * 0.4],
            [x + size * 1.5, y + size * 0.1],
            [x + size * 0.7, y + size * 0.35],
        ];
        return shape(rock, random, {
            outline: "ink",
            passes: 2,
            hatches: [
                {
                    tone: "shade",
                    angle: 70,
                    spacing: 2.2,
                    gap: 0.1,
                    region: [rock[2], rock[3], rock[4], [x + size * 0.8, y - size * 0.1]],
                },
            ],
        });
    });
    const shrubs = Array.from({ length: 14 }, () => {
        const x = between(random, 1216, 1400);
        return scribble([x, groundAt(x) + between(random, 2, 60)], between(random, 6, 12), random);
    });
    const tufts = Array.from({ length: 90 }, () => {
        const x = between(random, 1206, 1398);
        const ground = groundAt(x) + between(random, -2, 80);
        const height = between(random, 5, 15);
        return pencilLine(
            [
                [x, ground],
                [x + between(random, -4, 4), ground - height],
            ],
            random,
            { passes: 1, amplitude: 0.4 },
        );
    });
    const fencePosts = Array.from({ length: 8 }, (_, index) => {
        const x = 1246 + index * 22;
        const foot = groundAt(x) - 2 + (index % 2);
        return { foot: [x, foot] as Point, head: [x, foot - 15] as Point };
    });
    const fence = [
        ...fencePosts.map((post) => stroke(post.foot, post.head, random, 0.3)),
        pencilLine(
            fencePosts.map((post): Point => [post.head[0], post.head[1] + 3]),
            random,
            { passes: 2, amplitude: 0.5 },
        ),
        pencilLine(
            fencePosts.map((post): Point => [post.head[0], post.head[1] + 9]),
            random,
            { passes: 1, amplitude: 0.5 },
        ),
    ];
    return [
        shape(bluff, random, {
            smooth: true,
            outline: "ink",
            passes: 3,
            hatches: [
                { tone: "shade", angle: 62, spacing: 4.6, gap: 0.16, bend: 1 },
                { tone: "hatch", angle: 118, spacing: 7.5, gap: 0.3, bend: 1.2 },
            ],
        }),
        lines("line", ...strata),
        ...rocks,
        lines("line", ...shrubs, ...tufts),
        lines("ink", ...fence),
    ];
}
