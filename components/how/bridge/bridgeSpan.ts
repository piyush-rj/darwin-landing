import { lines, shape } from "@/components/redesign/sketch/shape";
import {
    type Drawing,
    pencilLine,
    type Point,
    type Random,
    type Tone,
    toPath,
} from "@/components/redesign/sketch/sketch";

import { FAR_TOWER, NEAR_TOWER, place, steps, WATER_LEVEL } from "./bridgeSpace";

const SPAN_START = -0.36;
const SPAN_END = 1.32;
const DECK_END = 3.6;
const CROSS_BRACING_ENDS_AT = 0.2;
const APPROACH_PIERS = [1.5, 1.8, 2.15, 2.6, 3.1];
const PANEL = 0.02;
const ROAD_FAR_EDGE = 0.09;
const ROAD_NEAR_EDGE = 0.91;
const TRUSS_DEPTH = 0.062;
const RAIL_HEIGHT = 0.022;
const LAMP_HEIGHT = 0.075;
const CABLE_THICKNESS = 0.014;
const DETAIL_FADES_AT = 0.42;

function cableHeight(along: number) {
    if (along < NEAR_TOWER) return (1 - along / SPAN_START) ** 1.15;
    if (along > FAR_TOWER) return (1 - (along - FAR_TOWER) / (SPAN_END - FAR_TOWER)) ** 1.15;
    return 1 - 3.88 * along * (1 - along);
}

function trace(points: Point[], random: Random, amplitude: number, passes = 1) {
    return pencilLine(points, random, { passes, amplitude, reach: 1.5 });
}

function rule(from: Point, to: Point, random: Random) {
    return trace([from, to], random, 0.25);
}

export function drawCable(side: number, tone: Tone, random: Random): Drawing[] {
    const stretches: [number, number][] = [
        [SPAN_START, NEAR_TOWER],
        [NEAR_TOWER, FAR_TOWER],
        [FAR_TOWER, SPAN_END],
    ];
    const upper = stretches.map(([from, to]) =>
        trace(
            steps(from, to, PANEL / 2).map((along) => place(along, cableHeight(along), side)),
            random,
            0.3,
            2,
        ),
    );
    const lower = stretches.map(([from, to]) =>
        trace(
            steps(from, to, PANEL / 2).map((along) =>
                place(along, cableHeight(along) - CABLE_THICKNESS, side),
            ),
            random,
            0.3,
        ),
    );
    const bands = steps(SPAN_START + PANEL, 0.7, PANEL).map((along) =>
        rule(
            place(along, cableHeight(along) + 0.005, side),
            place(along, cableHeight(along) - CABLE_THICKNESS - 0.005, side),
            random,
        ),
    );
    return [lines(tone, ...upper, ...lower, ...bands)];
}

export function drawSuspenders(side: number, tone: Tone, random: Random): Drawing[] {
    const ropes = steps(SPAN_START + PANEL, SPAN_END - PANEL, PANEL)
        .filter(
            (along) =>
                Math.abs(along - NEAR_TOWER) > PANEL / 2 &&
                Math.abs(along - FAR_TOWER) > PANEL / 2 &&
                cableHeight(along) > 0.035,
        )
        .map((along) =>
            rule(
                place(along, cableHeight(along) - CABLE_THICKNESS, side),
                place(along, RAIL_HEIGHT, side),
                random,
            ),
        );
    return [lines(tone, ...ropes)];
}

function drawTruss(random: Random): Drawing[] {
    const near: string[] = [];
    const far: string[] = [];
    steps(SPAN_START, DECK_END - PANEL, PANEL).forEach((along, index) => {
        const next = along + PANEL;
        const rising = index % 2 === 0;
        const bucket = along < DETAIL_FADES_AT ? near : far;
        bucket.push(
            rule(
                place(along, 0, ROAD_NEAR_EDGE),
                place(along, -TRUSS_DEPTH, ROAD_NEAR_EDGE),
                random,
            ),
            rule(
                place(along, rising ? -TRUSS_DEPTH : 0, ROAD_NEAR_EDGE),
                place(next, rising ? 0 : -TRUSS_DEPTH, ROAD_NEAR_EDGE),
                random,
            ),
        );
        if (along < CROSS_BRACING_ENDS_AT) {
            bucket.push(
                rule(
                    place(along, rising ? 0 : -TRUSS_DEPTH, ROAD_NEAR_EDGE),
                    place(next, rising ? -TRUSS_DEPTH : 0, ROAD_NEAR_EDGE),
                    random,
                ),
            );
        }
    });
    const midChord = trace(
        steps(SPAN_START, DETAIL_FADES_AT, PANEL).map((along) =>
            place(along, -TRUSS_DEPTH / 2, ROAD_NEAR_EDGE),
        ),
        random,
        0.25,
    );
    const railPosts = steps(SPAN_START, 0.7, PANEL / 2).map((along) =>
        rule(place(along, 0, ROAD_NEAR_EDGE), place(along, RAIL_HEIGHT, ROAD_NEAR_EDGE), random),
    );
    return [lines("line", ...near), lines("soft", ...far, midChord, ...railPosts)];
}

function drawApproachPiers(random: Random): Drawing[] {
    return APPROACH_PIERS.map((along) => {
        const column = [
            place(along, -TRUSS_DEPTH, ROAD_NEAR_EDGE),
            place(along + 0.03, -TRUSS_DEPTH, ROAD_NEAR_EDGE),
            place(along + 0.03, WATER_LEVEL, ROAD_NEAR_EDGE),
            place(along, WATER_LEVEL, ROAD_NEAR_EDGE),
        ];
        return shape(column, random, {
            outline: "line",
            passes: 1,
            hatches: [{ tone: "hatch", angle: 88, spacing: 1.6, gap: 0.05 }],
        });
    });
}

function drawLamps(random: Random): Drawing[] {
    const lamps = steps(SPAN_START + 0.03, 0.78, 0.06).flatMap((along) =>
        [
            [ROAD_FAR_EDGE, 0.07],
            [ROAD_NEAR_EDGE, -0.07],
        ].map(([edge, reach]) =>
            toPath([
                place(along, 0, edge),
                place(along, LAMP_HEIGHT, edge),
                place(along, LAMP_HEIGHT, edge + reach),
            ]),
        ),
    );
    return [lines("line", ...lamps.map((lamp) => lamp))].concat(
        lines("soft", rule(place(SPAN_START, 0, 0.5), place(DECK_END, 0, 0.5), random)),
    );
}

const CARS: [along: number, lane: number][] = [
    [-0.2, 0.2],
    [-0.11, 0.6],
    [-0.04, 0.28],
    [0.05, 0.62],
    [0.1, 0.22],
    [0.17, 0.58],
    [0.26, 0.3],
    [0.36, 0.6],
];

function drawCars(random: Random): Drawing[] {
    return CARS.flatMap(([along, lane]) => {
        const length = 0.014;
        const width = 0.15;
        const roofHeight = 0.02;
        const tail = [
            place(along, 0, lane),
            place(along, 0, lane + width),
            place(along, roofHeight, lane + width),
            place(along, roofHeight, lane),
        ];
        const roof = [
            place(along, roofHeight, lane),
            place(along, roofHeight, lane + width),
            place(along + length, roofHeight, lane + width),
            place(along + length, roofHeight, lane),
        ];
        return [
            shape(roof, random, { outline: "line", passes: 1 }),
            shape(tail, random, {
                outline: "line",
                passes: 1,
                hatches: [{ tone: "shade", angle: 90, spacing: 1.6, gap: 0 }],
            }),
        ];
    });
}

export function drawDeck(random: Random): Drawing[] {
    const stations = steps(SPAN_START, DECK_END, PANEL);
    const farEdge = stations.map((along) => place(along, 0, ROAD_FAR_EDGE));
    const nearEdge = stations.map((along) => place(along, 0, ROAD_NEAR_EDGE));
    const underside = stations.map((along) => place(along, -TRUSS_DEPTH, ROAD_NEAR_EDGE));
    const rail = (edge: number) =>
        trace(
            stations.map((along) => place(along, RAIL_HEIGHT, edge)),
            random,
            0.25,
        );
    return [
        ...drawApproachPiers(random),
        shape([...nearEdge, ...underside.toReversed()], random, { outline: false }),
        shape([...farEdge, ...nearEdge.toReversed()], random, { outline: false }),
        lines("ink", trace(nearEdge, random, 0.3, 2), trace(underside, random, 0.3, 2)),
        lines("line", trace(farEdge, random, 0.3), rail(ROAD_FAR_EDGE), rail(ROAD_NEAR_EDGE)),
        ...drawTruss(random),
        ...drawCars(random),
        ...drawLamps(random),
    ];
}
