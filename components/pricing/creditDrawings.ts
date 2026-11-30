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

export const STACK_WIDTH = 500;
export const STACK_HEIGHT = 200;

const COIN_RX = 32;
const COIN_RY = 8.5;
const COIN_HEIGHT = 11;
const GROUND = 166;

export type Stack = { x: number; coins: number };

function lowerRim(cx: number, cy: number, steps = 16): Point[] {
    return Array.from({ length: steps + 1 }, (_, index): Point => {
        const angle = (Math.PI * index) / steps;
        return [cx + Math.cos(angle) * COIN_RX, cy + Math.sin(angle) * COIN_RY];
    });
}

function coinSide(cx: number, top: number, random: Random): Drawing {
    const bottom = top + COIN_HEIGHT;
    const side: Point[] = [[cx - COIN_RX, top], [cx + COIN_RX, top], ...lowerRim(cx, bottom)];
    const shaded: Point[] = [
        [cx + COIN_RX * 0.45, top],
        [cx + COIN_RX, top],
        [cx + COIN_RX, bottom],
        [cx + COIN_RX * 0.45, bottom + COIN_RY * 0.9],
    ];
    return shape(side, random, {
        outline: "ink",
        passes: 1,
        hatches: [{ tone: "hatch", angle: 90, spacing: 2.6, gap: 0.18, region: shaded }],
    });
}

function coinFace(cx: number, top: number, random: Random): Drawing[] {
    const rim = ellipse(cx, top, COIN_RX, COIN_RY, 32);
    const inner = ellipse(cx, top, COIN_RX - 6, COIN_RY - 1.8, 28);
    return [
        shape(rim, random, { outline: "ink", passes: 1, smooth: true }),
        lines("soft", toPath(inner, true)),
    ];
}

function shadow(cx: number, random: Random): Drawing {
    const pool = ellipse(cx + 6, GROUND + COIN_RY + 1, COIN_RX + 8, COIN_RY + 1, 24);
    return lines("shade", hatch(pool, random, { angle: 0, spacing: 2.2, gap: 0.05, bend: 0.2 }));
}

function stack({ x, coins }: Stack, random: Random): Drawing[] {
    const drawings: Drawing[] = [shadow(x, random)];
    let top = GROUND;
    for (let coin = 0; coin < coins; coin += 1) {
        top -= COIN_HEIGHT;
        const cx = x + between(random, -1.4, 1.4);
        drawings.push(coinSide(cx, top, random));
        if (coin === coins - 1) drawings.push(...coinFace(cx, top, random));
    }
    return drawings;
}

function floor(random: Random): Drawing {
    const y = GROUND + COIN_RY + 6;
    return lines(
        "soft",
        pencilLine(
            [
                [36, y],
                [STACK_WIDTH - 36, y],
            ],
            random,
            { passes: 1, amplitude: 0.5 },
        ),
    );
}

export function drawStacks(stacks: Stack[], seed: number): Drawing[] {
    const random = seededRandom(seed);
    return [floor(random), ...stacks.flatMap((entry) => stack(entry, random))];
}
