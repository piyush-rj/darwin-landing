import { Cam, clamp, facing, fit, lerp, proj, seg, type Vec3 } from "../core/iso";
import { disposer, type FigureEls, type FigureHandle, mk, solid } from "../core/stage";
import { prepareStage, type Scene, setOpacity, slab, smooth, tag } from "./kit";

const WIDTH = 1400;
const HEIGHT = 640;
const GROUND = 4;
const COLUMNS = 26;
const ROWS = 9;
const PITCH_X = 34;
const PITCH_Y = 22;
const CARD_HALF_X = 13;
const CARD_HALF_Y = 7.5;
const CARD_THICKNESS = 2;
const CARD_GAP = 3;
const LIFT = 10;
const FLIGHT = 34;
const POP_SPAN = 0.025;
const MORPH_SPAN = 0.55;
const MARGIN_X = 24;
const MARGIN_Y = 18;
const GRID_X = (COLUMNS * PITCH_X) / 2;
const GRID_Y = (ROWS * PITCH_Y) / 2;
const PLINTH_X = GRID_X + MARGIN_X;
const PLINTH_Y = GRID_Y + MARGIN_Y;

export const LEDGER_CELLS = COLUMNS * ROWS;
export const ACTS = 2;
export const DAYS_PER_ACT = 92;
export const LEDGER_DAYS = DAYS_PER_ACT * ACTS;
const FILED_GROWTH_AFTER_FIRST_ACT = 2.4;
const FIXED_PER_WEEKEND = 1;

const CAMERA = { az: 42, k: 0.5, scale: 1.85, cx: 0.54, cy: 0.36 };

const TOWERS = [
    { name: "more hands", x: -150 },
    { name: "more process", x: 0 },
    { name: "more bots", x: 150 },
];
const TOWER_BASE = { columns: 3, rows: 2 };

type Spot = Vec3;

function rng(seed: number) {
    let state = seed;
    return () => {
        state = (state * 1664525 + 1013904223) % 4294967296;
        return state / 4294967296;
    };
}

function seededOrder(seed: number) {
    const next = rng(seed);
    const order = Array.from({ length: LEDGER_CELLS }, (_, index) => index);
    for (let index = order.length - 1; index > 0; index -= 1) {
        const swap = Math.floor(next() * (index + 1));
        [order[index], order[swap]] = [order[swap]!, order[index]!];
    }
    return order;
}

const ARRIVAL = seededOrder(11);
const FIXED = seededOrder(29);

export function actAt(progress: number) {
    return Math.min(ACTS - 1, Math.floor(progress * ACTS));
}

function withinAct(progress: number) {
    return clamp(progress * ACTS - actAt(progress), 0, 1);
}

export function dayAt(progress: number) {
    return Math.min(LEDGER_DAYS, Math.floor(progress * LEDGER_DAYS));
}

export function filedAt(progress: number) {
    const act = actAt(progress);
    if (act === 0) return Math.floor(LEDGER_CELLS * withinAct(progress));
    return Math.floor(LEDGER_CELLS * (1 + withinAct(progress) * FILED_GROWTH_AFTER_FIRST_ACT));
}

export function fixedAt(progress: number) {
    return Math.floor(dayAt(progress) / 7) * FIXED_PER_WEEKEND;
}

function stackSpot(order: number, centreX: number, columns: number, rows: number): Spot {
    const perLayer = columns * rows;
    const layer = Math.floor(order / perLayer);
    const place = order % perLayer;
    const column = place % columns;
    const row = Math.floor(place / columns);
    return [
        centreX + (column - (columns - 1) / 2) * (CARD_HALF_X * 2 + CARD_GAP),
        (row - (rows - 1) / 2) * (CARD_HALF_Y * 2 + CARD_GAP),
        GROUND + layer * CARD_THICKNESS,
    ];
}

function stackHeight(count: number, columns: number, rows: number) {
    return GROUND + Math.ceil(count / (columns * rows)) * CARD_THICKNESS;
}

function gridSpot(index: number): Spot {
    const column = index % COLUMNS;
    const row = Math.floor(index / COLUMNS);
    return [
        -GRID_X + PITCH_X / 2 + column * PITCH_X,
        -GRID_Y + PITCH_Y / 2 + row * PITCH_Y,
        GROUND,
    ];
}

function towerSpot(slot: number): Spot {
    const tower = TOWERS[slot % TOWERS.length]!;
    const order = Math.floor(slot / TOWERS.length);
    return stackSpot(order, tower.x, TOWER_BASE.columns, TOWER_BASE.rows);
}

export function mountLedgerWall(els: FigureEls, value: number): FigureHandle {
    const bag = disposer();
    const root = prepareStage(els, bag, WIDTH, HEIGHT);
    els.svg.setAttribute("preserveAspectRatio", "xMidYMid slice");

    const camera = Cam(CAMERA.az, CAMERA.k, CAMERA.scale);
    fit(
        camera,
        [
            [-PLINTH_X, -PLINTH_Y, 0],
            [PLINTH_X, PLINTH_Y, 0],
            [-PLINTH_X, PLINTH_Y, 0],
            [PLINTH_X, -PLINTH_Y, 0],
        ],
        WIDTH * CAMERA.cx,
        HEIGHT * CAMERA.cy,
    );
    const scene: Scene = { P: proj(camera), front: facing(camera) };
    const { P } = scene;

    slab(solid(root), scene, [0, 0], PLINTH_X, PLINTH_Y, 0, GROUND, 10);
    let lines = "";
    for (let column = 0; column <= COLUMNS; column += 1) {
        const x = -GRID_X + column * PITCH_X;
        lines += seg(P(x, -GRID_Y, GROUND), P(x, GRID_Y, GROUND));
    }
    for (let row = 0; row <= ROWS; row += 1) {
        const y = -GRID_Y + row * PITCH_Y;
        lines += seg(P(-GRID_X, y, GROUND), P(GRID_X, y, GROUND));
    }
    mk("path", { d: lines, class: "nf lo", "stroke-dasharray": "1 3" }, root);

    const slotOf = new Array<number>(LEDGER_CELLS);
    ARRIVAL.forEach((cellIndex, slot) => {
        slotOf[cellIndex] = slot;
    });

    const cells = ARRIVAL.map((index) => ({
        index,
        el: solid(root),
        slot: slotOf[index]!,
        spots: [gridSpot(index), towerSpot(slotOf[index]!)] as [Spot, Spot],
    }));

    const labels = mk("g", {}, root);
    const towerTags = TOWERS.map((tower) => {
        const towerTag = tag(
            labels,
            scene,
            [
                tower.x,
                0,
                stackHeight(LEDGER_CELLS / TOWERS.length, TOWER_BASE.columns, TOWER_BASE.rows),
            ],
            tower.name,
            40,
        );
        towerTag.label.classList.add("on", "hairline-tower");
        return towerTag;
    });

    let drawn = -1;

    function render(progress: number) {
        const act = actAt(progress);
        const t = withinAct(progress);
        const arrived = (act === 0 ? t : 1) * LEDGER_CELLS;
        const fixedSet = new Set(FIXED.slice(0, Math.min(LEDGER_CELLS, fixedAt(progress))));

        cells.forEach((cell) => {
            const since = arrived - cell.slot;
            if (since <= 0) {
                setOpacity(cell.el.g, 0);
                return;
            }
            const settle = clamp(since / (POP_SPAN * LEDGER_CELLS), 0, 1);
            let spot = cell.spots[0];
            let hover = LIFT * (1 - settle);

            if (act > 0) {
                const start = (cell.slot / LEDGER_CELLS) * (1 - MORPH_SPAN);
                const flight = smooth(clamp((t - start) / MORPH_SPAN, 0, 1));
                const [from, to] = cell.spots;
                spot = [
                    lerp(from[0], to[0], flight),
                    lerp(from[1], to[1], flight),
                    lerp(from[2], to[2], flight),
                ];
                hover = Math.sin(flight * Math.PI) * FLIGHT;
            }

            setOpacity(cell.el.g, Math.min(1, settle * 3));
            cell.el.sil.classList.toggle("filled", fixedSet.has(cell.index));
            slab(
                cell.el,
                scene,
                [spot[0], spot[1]],
                CARD_HALF_X,
                CARD_HALF_Y,
                spot[2] + hover,
                CARD_THICKNESS,
                1.2,
            );
        });

        const settledIn = smooth(clamp((t - (1 - MORPH_SPAN)) / MORPH_SPAN, 0, 1));
        towerTags.forEach(({ label, leader }) => {
            setOpacity(label, act === 1 ? settledIn : 0);
            setOpacity(leader, act === 1 ? settledIn : 0);
        });
    }

    function set(next: number) {
        const progress = clamp(next, 0, 1);
        if (progress === drawn) return;
        drawn = progress;
        render(progress);
    }

    set(value);

    return { set, destroy: bag.dispose };
}
