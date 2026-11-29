import { lines, shape } from "@/components/redesign/sketch/shape";
import {
    type Drawing,
    hatch,
    lerp,
    pencilLine,
    type Point,
    type Random,
    type Tone,
} from "@/components/redesign/sketch/sketch";

import { FAR_SIDE, NEAR_SIDE, place, steps, WATER_LEVEL } from "./bridgeSpace";

const TOWER_TOP = 1;
const PIER_TOP = WATER_LEVEL + 0.075;
const LEG_HALF_WIDTH_AT_BASE = 0.115;
const LEG_HALF_WIDTH_AT_TOP = 0.07;
const LEG_DEPTH = 0.013;
const PIER_HALF_DEPTH = 0.022;
const PIER_OVERHANG = 0.2;
const STRUT_HEIGHT = 0.075;
const STRUT_LEVELS = [-0.2, 0.3, 0.52, 0.72, 0.905];
const SETBACK_LEVELS = [0.3, 0.52, 0.72, 0.905];
const PLATE_HEIGHT = 0.042;
const RIB_SHARES = [0.2, 0.35, 0.5, 0.65, 0.8];

export type TowerLook = { outline: Tone; detail: Tone; shade: Tone; fine: boolean };

export const NEAR_TOWER_LOOK: TowerLook = {
    outline: "ink",
    detail: "line",
    shade: "shade",
    fine: true,
};
export const FAR_TOWER_LOOK: TowerLook = {
    outline: "line",
    detail: "soft",
    shade: "hatch",
    fine: false,
};

function legHalfWidth(height: number) {
    const climbed = (height - PIER_TOP) / (TOWER_TOP - PIER_TOP);
    return LEG_HALF_WIDTH_AT_BASE + (LEG_HALF_WIDTH_AT_TOP - LEG_HALF_WIDTH_AT_BASE) * climbed;
}

function rule(from: Point, to: Point, random: Random) {
    return pencilLine([from, to], random, { passes: 1, amplitude: 0.3, reach: 1.5 });
}

export function drawLeg(along: number, side: number, look: TowerLook, random: Random): Drawing[] {
    const corner = (height: number, edge: -1 | 1, depth = 0) =>
        place(along + depth, height, side + edge * legHalfWidth(height));
    const front = [
        corner(PIER_TOP, -1),
        corner(PIER_TOP, 1),
        corner(TOWER_TOP, 1),
        corner(TOWER_TOP, -1),
    ];
    const flank = [
        corner(PIER_TOP, 1),
        corner(PIER_TOP, 1, LEG_DEPTH),
        corner(TOWER_TOP, 1, LEG_DEPTH),
        corner(TOWER_TOP, 1),
    ];
    const cap = [
        place(along, TOWER_TOP, side - 0.05),
        place(along, TOWER_TOP, side + 0.05),
        place(along, TOWER_TOP + 0.035, side + 0.04),
        place(along, TOWER_TOP + 0.035, side - 0.04),
    ];
    const setbacks = SETBACK_LEVELS.map((level) =>
        rule(corner(level, -1), corner(level, 1), random),
    );
    const flutes = look.fine
        ? [-0.4, 0.4].map((offset) =>
              rule(
                  place(along, PIER_TOP, side + offset * legHalfWidth(PIER_TOP)),
                  place(along, TOWER_TOP, side + offset * legHalfWidth(TOWER_TOP)),
                  random,
              ),
          )
        : [];
    const joints = look.fine
        ? steps(PIER_TOP + PLATE_HEIGHT, TOWER_TOP - PLATE_HEIGHT / 2, PLATE_HEIGHT).map((level) =>
              rule(corner(level, -1), corner(level, 1), random),
          )
        : [];
    return [
        shape(flank, random, {
            outline: look.outline,
            passes: 1,
            hatches: [
                { tone: look.shade, angle: 86, spacing: look.fine ? 2.2 : 1.8, gap: 0.04 },
                ...(look.fine
                    ? [{ tone: "hatch" as const, angle: 24, spacing: 5, gap: 0.25, bend: 0.5 }]
                    : []),
            ],
        }),
        shape(front, random, {
            outline: look.outline,
            passes: 2,
            hatches: look.fine
                ? [
                      {
                          tone: "hatch",
                          angle: 88,
                          spacing: 3.4,
                          gap: 0.3,
                          region: [
                              corner(PIER_TOP, -1),
                              place(along, PIER_TOP, side - 0.4 * legHalfWidth(PIER_TOP)),
                              place(along, TOWER_TOP, side - 0.4 * legHalfWidth(TOWER_TOP)),
                              corner(TOWER_TOP, -1),
                          ],
                      },
                  ]
                : [],
        }),
        lines("hatch", ...joints),
        lines(look.detail, ...setbacks, ...flutes),
        shape(cap, random, { outline: look.outline, passes: 1 }),
        lines(
            look.detail,
            rule(
                place(along, TOWER_TOP + 0.035, side),
                place(along, TOWER_TOP + 0.085, side),
                random,
            ),
        ),
    ];
}

export function drawStruts(along: number, look: TowerLook, random: Random): Drawing[] {
    return STRUT_LEVELS.flatMap((level) => {
        const top = level + STRUT_HEIGHT;
        const inner = (height: number, side: number) =>
            place(
                along,
                height,
                side === FAR_SIDE ? legHalfWidth(height) : NEAR_SIDE - legHalfWidth(height),
            );
        const strut = [
            inner(level, FAR_SIDE),
            inner(level, NEAR_SIDE),
            inner(top, NEAR_SIDE),
            inner(top, FAR_SIDE),
        ];
        const panelBottom = lerp(strut[0], strut[3], 0.24);
        const panelTop = lerp(strut[0], strut[3], 0.76);
        const panelBottomEnd = lerp(strut[1], strut[2], 0.24);
        const panelTopEnd = lerp(strut[1], strut[2], 0.76);
        const ribs = look.fine
            ? RIB_SHARES.flatMap((share, index) => {
                  const next = RIB_SHARES[index + 1];
                  const rib = rule(
                      lerp(panelBottom, panelBottomEnd, share),
                      lerp(panelTop, panelTopEnd, share),
                      random,
                  );
                  if (next === undefined) return [rib];
                  return [
                      rib,
                      rule(
                          lerp(panelBottom, panelBottomEnd, share),
                          lerp(panelTop, panelTopEnd, next),
                          random,
                      ),
                      rule(
                          lerp(panelTop, panelTopEnd, share),
                          lerp(panelBottom, panelBottomEnd, next),
                          random,
                      ),
                  ];
              })
            : [];
        return [
            shape(strut, random, {
                outline: look.outline,
                passes: look.fine ? 2 : 1,
                hatches: look.fine
                    ? [
                          {
                              tone: "hatch",
                              angle: 4,
                              spacing: 3,
                              gap: 0.1,
                              region: [strut[0], strut[1], panelBottomEnd, panelBottom],
                          },
                      ]
                    : [],
            }),
            lines(
                look.detail,
                rule(panelBottom, panelBottomEnd, random),
                rule(panelTop, panelTopEnd, random),
                ...ribs,
            ),
        ];
    });
}

export function drawPier(along: number, look: TowerLook, random: Random): Drawing[] {
    const near = along - PIER_HALF_DEPTH;
    const far = along + PIER_HALF_DEPTH;
    const farEdge = FAR_SIDE - PIER_OVERHANG;
    const nearEdge = NEAR_SIDE + PIER_OVERHANG;
    const front = [
        place(near, WATER_LEVEL, farEdge),
        place(near, WATER_LEVEL, nearEdge),
        place(near, PIER_TOP, nearEdge),
        place(near, PIER_TOP, farEdge),
    ];
    const flank = [
        place(near, WATER_LEVEL, nearEdge),
        place(far, WATER_LEVEL, nearEdge),
        place(far, PIER_TOP, nearEdge),
        place(near, PIER_TOP, nearEdge),
    ];
    const top = [
        place(near, PIER_TOP, farEdge),
        place(near, PIER_TOP, nearEdge),
        place(far, PIER_TOP, nearEdge),
        place(far, PIER_TOP, farEdge),
    ];
    return [
        shape(top, random, { outline: look.outline, passes: 1 }),
        shape(flank, random, {
            outline: look.outline,
            passes: 1,
            hatches: [{ tone: look.shade, angle: 80, spacing: 2.4, gap: 0.05 }],
        }),
        shape(front, random, {
            outline: look.outline,
            passes: 2,
            hatches: look.fine
                ? [{ tone: "hatch", angle: 2, spacing: 5, gap: 0.3, bend: 0.4 }]
                : [],
        }),
        lines(
            look.detail,
            hatch(
                [
                    place(near, WATER_LEVEL - 0.012, farEdge - 0.1),
                    place(near, WATER_LEVEL - 0.012, nearEdge + 0.1),
                    place(near, WATER_LEVEL + 0.012, nearEdge + 0.1),
                    place(near, WATER_LEVEL + 0.012, farEdge - 0.1),
                ],
                random,
                { angle: 0, spacing: 1.8, gap: 0.2, trim: 8, bend: 0.5 },
            ),
        ),
    ];
}
