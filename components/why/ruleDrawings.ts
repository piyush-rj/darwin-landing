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

const rect = (x0: number, y0: number, x1: number, y1: number): Point[] => [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
];

function rotated(points: Point[], degrees: number): Point[] {
    const cx = points.reduce((sum, [x]) => sum + x, 0) / points.length;
    const cy = points.reduce((sum, [, y]) => sum + y, 0) / points.length;
    const radians = (degrees * Math.PI) / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);
    return points.map(([x, y]): Point => [
        cx + (x - cx) * cos - (y - cy) * sin,
        cy + (x - cx) * sin + (y - cy) * cos,
    ]);
}

function rule(a: Point, b: Point, random: Random, tone: "ink" | "line" | "soft" = "soft") {
    return lines(tone, pencilLine([a, b], random, { passes: 1, amplitude: 0.5 }));
}

function plank(x0: number, y0: number, x1: number, y1: number, random: Random): Drawing {
    return shape(rect(x0, y0, x1, y1), random, {
        outline: "ink",
        passes: 1,
        grainTone: "grain",
        grainDensity: 0.35,
        grainSize: 4,
    });
}

function key(hook: Point, random: Random, swing = 0): Drawing[] {
    const [x, y] = hook;
    const bowRadius = 13;
    const bow = rotated(ellipse(x, y + 18, bowRadius, bowRadius, 20), swing);
    const shaft = rotated(rect(x - 3, y + 30, x + 3, y + 92), swing);
    const toothA = rotated(rect(x + 3, y + 70, x + 15, y + 77), swing);
    const toothB = rotated(rect(x + 3, y + 82, x + 11, y + 89), swing);
    return [
        shape(bow, random, { outline: "ink", passes: 1, smooth: true }),
        lines("line", toPath(rotated(ellipse(x, y + 18, 5, 5, 12), swing), true)),
        shape(shaft, random, {
            outline: "ink",
            passes: 1,
            hatches: [{ tone: "hatch", angle: 90, spacing: 2.2, gap: 0.2 }],
        }),
        shape(toothA, random, { outline: "ink", passes: 1 }),
        shape(toothB, random, { outline: "ink", passes: 1 }),
    ];
}

function hookArc(x: number, y: number, random: Random): Drawing {
    const arc: Point[] = Array.from({ length: 9 }, (_, index): Point => {
        const angle = Math.PI + (Math.PI * index) / 8;
        return [x + Math.cos(angle) * 7, y + 6 + Math.sin(angle) * 7];
    });
    return lines(
        "ink",
        pencilLine(
            [
                [x, y - 10],
                [x, y],
            ],
            random,
            { passes: 1, amplitude: 0.4 },
        ),
        pencilLine(arc, random, { passes: 1, amplitude: 0.4 }),
    );
}

function circle(
    cx: number,
    cy: number,
    radius: number,
    random: Random,
    tone: "ink" | "line" = "ink",
) {
    return lines(
        tone,
        pencilLine(ellipse(cx, cy, radius, radius, 24), random, {
            closed: true,
            smooth: true,
            passes: 1,
            amplitude: 0.35,
        }),
    );
}

function disc(cx: number, cy: number, radius: number): Drawing {
    return { fill: toPath(ellipse(cx, cy, radius, radius, 24), true), strokes: [] };
}

export function drawGate(): Drawing[] {
    const random = seededRandom(9101);
    const drawings: Drawing[] = [];
    const groundY = 596;
    const leftPost = { x0: 112, x1: 146 };
    const rightPost = { x0: 468, x1: 502 };
    const armY0 = 352;
    const armY1 = 374;

    drawings.push(rule([30, groundY], [570, groundY], random, "ink"));
    drawings.push(
        lines(
            "shade",
            hatch(rect(30, groundY, 570, groundY + 22), random, {
                angle: 0,
                spacing: 2.6,
                gap: 0.12,
                bend: 0.25,
            }),
        ),
    );
    for (const [x0, x1] of [
        [250, 262],
        [294, 306],
        [338, 350],
    ]) {
        drawings.push(
            shape(
                [
                    [x0 + 3, groundY - 44],
                    [x1 - 3, groundY - 44],
                    [x1, groundY - 8],
                    [x0, groundY - 8],
                ],
                random,
                { outline: "soft", passes: 1 },
            ),
        );
    }

    for (const post of [leftPost, rightPost]) {
        drawings.push(
            shape(rect(post.x0, 232, post.x1, groundY), random, {
                outline: "ink",
                passes: 1,
                hatches: [{ tone: "hatch", angle: 82, spacing: 4.2, gap: 0.35, bend: 0.3 }],
            }),
        );
        drawings.push(
            shape(rect(post.x0 - 12, groundY - 16, post.x1 + 12, groundY), random, {
                outline: "ink",
                passes: 1,
            }),
        );
        drawings.push(
            shape(rect(post.x0 - 5, 220, post.x1 + 5, 232), random, { outline: "ink", passes: 1 }),
        );
    }

    const pivot = rect(leftPost.x1 - 4, armY0 - 18, leftPost.x1 + 44, armY1 + 18);
    drawings.push(
        shape(pivot, random, {
            outline: "ink",
            passes: 1,
            hatches: [{ tone: "shade", angle: 45, spacing: 2.6, gap: 0.08, bend: 0.2 }],
        }),
    );
    drawings.push(disc(leftPost.x1 + 20, (armY0 + armY1) / 2, 6));
    drawings.push(circle(leftPost.x1 + 20, (armY0 + armY1) / 2, 6, random));
    drawings.push(
        shape(rect(leftPost.x0 - 42, armY0 + 2, leftPost.x0 - 2, armY1 - 2), random, {
            outline: "ink",
            passes: 1,
            hatches: [{ tone: "shade", angle: 90, spacing: 2.4, gap: 0.05, bend: 0.2 }],
        }),
    );

    const armX0 = leftPost.x1 + 40;
    const armX1 = rightPost.x0 - 6;
    drawings.push(shape(rect(armX0, armY0, armX1, armY1), random, { outline: "ink", passes: 2 }));
    const stripe = 40;
    for (let x = armX0 + 16, index = 0; x + stripe <= armX1; x += stripe, index++) {
        if (index % 2 === 0) continue;
        const band: Point[] = [
            [x, armY1],
            [x + 12, armY0],
            [x + stripe, armY0],
            [x + stripe - 12, armY1],
        ];
        drawings.push(
            shape(band, random, {
                outline: "line",
                passes: 1,
                hatches: [{ tone: "shade", angle: 60, spacing: 2.2, gap: 0.04, bend: 0.15 }],
            }),
        );
    }
    drawings.push(
        shape(
            [
                [rightPost.x0 - 14, armY1 + 2],
                [rightPost.x0, armY1 + 2],
                [rightPost.x0, armY1 + 26],
                [rightPost.x0 - 14, armY1 + 26],
            ],
            random,
            { outline: "ink", passes: 1 },
        ),
    );
    drawings.push(
        rule([rightPost.x0 - 14, armY1 + 2], [rightPost.x0 - 14, armY0 - 6], random, "ink"),
    );

    const box = { x0: 94, y0: 132, x1: 164, y1: 220 };
    drawings.push(plank(box.x0, box.y0, box.x1, box.y1, random));
    drawings.push(
        lines(
            "line",
            pencilLine(rect(box.x0 + 8, box.y0 + 8, box.x1 - 8, box.y1 - 8), random, {
                closed: true,
                passes: 1,
                amplitude: 0.4,
            }),
        ),
    );
    [154, 176, 198].forEach((cy, index) => {
        const cx = (box.x0 + box.x1) / 2;
        if (index < 2) {
            drawings.push(
                lines(
                    "shade",
                    hatch(ellipse(cx, cy, 8, 8, 20), random, {
                        angle: 45,
                        spacing: 1.8,
                        gap: 0.04,
                        bend: 0.15,
                    }),
                ),
            );
        } else {
            drawings.push(disc(cx, cy, 8));
            drawings.push(circle(cx, cy, 3, random, "line"));
        }
        drawings.push(circle(cx, cy, 8, random));
    });

    drawings.push(rule([300, 52], [300, 92], random, "line"));
    drawings.push(circle(300, 96, 4, random, "line"));
    drawings.push(
        lines(
            "line",
            pencilLine(
                [
                    [300, 100],
                    [252, 158],
                ],
                random,
                { passes: 1, amplitude: 0.5 },
            ),
            pencilLine(
                [
                    [300, 100],
                    [348, 158],
                ],
                random,
                { passes: 1, amplitude: 0.5 },
            ),
        ),
    );
    drawings.push(plank(212, 158, 388, 212, random));
    drawings.push(
        lines(
            "line",
            pencilLine(rect(220, 166, 380, 204), random, {
                closed: true,
                passes: 1,
                amplitude: 0.4,
            }),
        ),
    );
    drawings.push(circle(252, 162, 2.5, random, "line"));
    drawings.push(circle(348, 162, 2.5, random, "line"));

    const crate = { x0: 364, y0: 492, x1: 452, y1: groundY - 16 };
    drawings.push(
        shape(rect(crate.x0, crate.y0, crate.x1, crate.y1), random, {
            outline: "ink",
            passes: 1,
            grainTone: "grain",
            grainDensity: 0.3,
            grainSize: 4,
        }),
    );
    for (const y of [crate.y0 + 22, crate.y0 + 44, crate.y0 + 66]) {
        drawings.push(rule([crate.x0, y], [crate.x1, y], random, "soft"));
    }
    drawings.push(rule([crate.x0 + 4, crate.y1 - 4], [crate.x1 - 4, crate.y0 + 4], random, "line"));
    const topFace: Point[] = [
        [crate.x0, crate.y0],
        [crate.x0 + 22, crate.y0 - 22],
        [crate.x1 + 22, crate.y0 - 22],
        [crate.x1, crate.y0],
    ];
    const sideFace: Point[] = [
        [crate.x1, crate.y0],
        [crate.x1 + 22, crate.y0 - 22],
        [crate.x1 + 22, crate.y1 - 22],
        [crate.x1, crate.y1],
    ];
    drawings.push(
        shape(topFace, random, {
            outline: "ink",
            passes: 1,
            hatches: [{ tone: "hatch", angle: 0, spacing: 4.4, gap: 0.3 }],
        }),
    );
    drawings.push(
        shape(sideFace, random, {
            outline: "ink",
            passes: 1,
            hatches: [{ tone: "shade", angle: 90, spacing: 2.8, gap: 0.08 }],
        }),
    );
    const tag = rect(crate.x0 + 14, crate.y0 + 28, crate.x1 - 14, crate.y0 + 60);
    drawings.push(shape(tag, random, { outline: "ink", passes: 1 }));
    drawings.push(
        lines(
            "ink",
            pencilLine(
                [
                    [crate.x0 + 28, crate.y0 + 45],
                    [crate.x0 + 38, crate.y0 + 54],
                    [crate.x0 + 58, crate.y0 + 34],
                ],
                random,
                { passes: 2, amplitude: 0.5 },
            ),
        ),
    );
    return drawings;
}

export function drawKeyBoard(): Drawing[] {
    const random = seededRandom(9102);
    const drawings: Drawing[] = [];

    drawings.push(plank(110, 96, 490, 624, random));
    drawings.push(
        lines(
            "hatch",
            hatch(rect(110, 96, 490, 624), random, { angle: 0, spacing: 7, gap: 0.4, bend: 0.4 }),
        ),
    );
    drawings.push(plank(132, 118, 468, 602, random));
    drawings.push(rule([132, 118], [110, 96], random, "line"));
    drawings.push(rule([468, 118], [490, 96], random, "line"));
    drawings.push(rule([132, 602], [110, 624], random, "line"));
    drawings.push(rule([468, 602], [490, 624], random, "line"));

    const columns = [200, 300, 400];
    const rows = [196, 336, 476];
    rows.forEach((y, row) => {
        drawings.push(rule([152, y + 118], [448, y + 118], random, "soft"));
        columns.forEach((x, column) => {
            drawings.push(hookArc(x, y, random));
            const empty = row === 1 && column === 1;
            if (!empty) {
                drawings.push(...key([x, y], random, between(random, -4, 4)));
            }
            const plate = rect(x - 24, y + 100, x + 24, y + 114);
            drawings.push(
                shape(plate, random, {
                    outline: "line",
                    passes: 1,
                    hatches: empty ? [] : [{ tone: "soft", angle: 0, spacing: 3.5, gap: 0.5 }],
                }),
            );
        });
    });

    const empty: Point = [300, 336];
    drawings.push(
        lines(
            "line",
            pencilLine(
                [
                    [empty[0] - 18, empty[1] + 40],
                    [empty[0] + 18, empty[1] + 40],
                ],
                random,
                {
                    passes: 1,
                    amplitude: 0.5,
                },
            ),
        ),
    );
    const tagShape: Point[] = [
        [empty[0] - 22, empty[1] + 54],
        [empty[0] + 22, empty[1] + 54],
        [empty[0] + 22, empty[1] + 78],
        [empty[0] - 22, empty[1] + 78],
    ];
    drawings.push(shape(rotated(tagShape, -6), random, { outline: "ink", passes: 1 }));
    drawings.push(
        lines(
            "line",
            pencilLine(
                [
                    [empty[0], empty[1] + 6],
                    [empty[0] - 3, empty[1] + 52],
                ],
                random,
                { passes: 1, amplitude: 0.4 },
            ),
        ),
    );
    return drawings;
}

export function drawBoard(): Drawing[] {
    const random = seededRandom(9103);
    const drawings: Drawing[] = [];
    const frame = { x0: 56, y0: 120, x1: 544, y1: 612 };
    const inner = { x0: 70, y0: 134, x1: 530, y1: 598 };
    const headerBottom = 178;
    const columns = [inner.x0, 185, 300, 415, inner.x1];

    drawings.push(plank(frame.x0, frame.y0, frame.x1, frame.y1, random));
    drawings.push(
        shape(rect(inner.x0, inner.y0, inner.x1, inner.y1), random, {
            outline: "line",
            passes: 1,
            grainTone: "grain",
            grainDensity: 0.2,
            grainSize: 5,
        }),
    );
    drawings.push(rule([inner.x0, headerBottom], [inner.x1, headerBottom], random, "ink"));
    for (const x of columns.slice(1, -1)) {
        drawings.push(rule([x, inner.y0], [x, inner.y1], random, "line"));
    }
    for (const [x, y] of [
        [frame.x0 + 7, frame.y0 + 7],
        [frame.x1 - 7, frame.y0 + 7],
        [frame.x0 + 7, frame.y1 - 7],
        [frame.x1 - 7, frame.y1 - 7],
    ] as Point[]) {
        drawings.push(disc(x, y, 2.4));
    }

    const stacks = [4, 2, 1, 3];
    stacks.forEach((count, column) => {
        const cx = (columns[column] + columns[column + 1]) / 2;
        for (let index = 0; index < count; index++) {
            const top = 200 + index * 94;
            const tilt = between(random, -2.2, 2.2);
            const card = rotated(rect(cx - 44, top, cx + 44, top + 74), tilt);
            drawings.push(shape(card, random, { outline: "ink", passes: 1 }));
            const [tx, ty] = card[0];
            drawings.push(disc(cx, ty + 8, 3));
            drawings.push(circle(cx, ty + 8, 3, random, "line"));
            const working = column === 1 && index === 0;
            const done = column === 3;
            const textLines = working ? 2 : 3;
            for (let line = 0; line < textLines; line++) {
                const width = line === textLines - 1 ? 34 : 62;
                const y = ty + 24 + line * 13;
                drawings.push(
                    lines(
                        "soft",
                        pencilLine(
                            [
                                [tx + 12, y],
                                [tx + 12 + width, y],
                            ],
                            random,
                            {
                                passes: 1,
                                amplitude: 0.45,
                            },
                        ),
                    ),
                );
            }
            if (working) {
                const track = rect(tx + 12, ty + 56, tx + 76, ty + 62);
                drawings.push(shape(track, random, { outline: "line", passes: 1 }));
                drawings.push(
                    shape(rect(tx + 12, ty + 56, tx + 46, ty + 62), random, {
                        outline: "line",
                        passes: 1,
                        hatches: [{ tone: "dark", angle: 60, spacing: 1.8, gap: 0.02, bend: 0.1 }],
                    }),
                );
            }
            if (done) {
                drawings.push(
                    lines(
                        "ink",
                        pencilLine(
                            [
                                [tx + 60, ty + 54],
                                [tx + 67, ty + 62],
                                [tx + 80, ty + 46],
                            ],
                            random,
                            { passes: 1, amplitude: 0.5 },
                        ),
                    ),
                );
            }
        }
    });

    const noteX = (columns[2] + columns[3]) / 2;
    const note = rotated(rect(noteX - 40, 300, noteX + 40, 366), -4);
    drawings.push(shape(note, random, { outline: "ink", passes: 1 }));
    const [nx, ny] = note[0];
    drawings.push(disc(noteX, ny + 8, 3));
    drawings.push(circle(noteX, ny + 8, 3, random, "line"));
    const corner: Point[] = [note[2], [note[2][0] - 16, note[2][1]], [note[2][0], note[2][1] - 16]];
    drawings.push(shape(corner, random, { outline: "line", passes: 1 }));
    drawings.push(
        lines(
            "soft",
            pencilLine(
                [
                    [nx + 12, ny + 26],
                    [nx + 66, ny + 26],
                ],
                random,
                { passes: 1, amplitude: 0.45 },
            ),
            pencilLine(
                [
                    [nx + 12, ny + 39],
                    [nx + 58, ny + 39],
                ],
                random,
                { passes: 1, amplitude: 0.45 },
            ),
        ),
    );
    drawings.push(
        lines(
            "ink",
            pencilLine(
                [
                    [nx + 14, ny + 58],
                    [nx + 14, ny + 50],
                ],
                random,
                { passes: 1, amplitude: 0.3 },
            ),
            pencilLine(
                [
                    [nx + 10, ny + 46],
                    [nx + 14, ny + 42],
                    [nx + 20, ny + 44],
                    [nx + 16, ny + 49],
                ],
                random,
                { passes: 1, amplitude: 0.3, smooth: true },
            ),
        ),
    );
    return drawings;
}

export const GATE_MARKS: Point[] = [
    [129, 132],
    [300, 363],
    [474, 470],
];
export const BOARD_COLUMNS = [127.5, 242.5, 357.5, 472.5];
export const KEY_BOARD_MARKS: Point[] = [
    [110, 96],
    [300, 336],
    [490, 624],
];
export const BOARD_MARKS: Point[] = [
    [56, 120],
    [300, 176],
    [544, 612],
];
