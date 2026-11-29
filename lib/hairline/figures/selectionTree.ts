import {
    Cam,
    circ,
    clamp,
    facing,
    fit,
    lerp,
    open,
    poly,
    proj,
    rad,
    ringAt,
    seg,
    type Vec3,
} from "../core/iso";
import { reducedMotion } from "../core/motion";
import { disposer, type FigureEls, type FigureHandle, mk, register, solid } from "../core/stage";
import { prepareStage, type Scene, setOpacity, slab, smooth, tag } from "./kit";

const WIDTH = 1200;
const HEIGHT = 720;
const GROW_SECONDS = 4;
const ROOT: Vec3 = [0, 0, 0];
const CAMERA = { az: 42, k: 0.5, scale: 3 };
const TREE = {
    lengths: [54, 48, 43, 39, 35],
    tilts: [0, 42, 50, 56, 62],
    widths: [2.4, 1.9, 1.5, 1.2, 1],
    spread: 60,
    growFrom: 0.04,
    growStep: 0.16,
    survival: 0.7,
    leafFlight: 0.1,
};
const LAST_DEPTH = TREE.lengths.length - 1;
const LEAF = { halfX: 13, halfY: 7.5, thickness: 2 };
const SOIL_RADII = [30, 16];
const BRANCH_SAMPLES = 8;
const FAILED_TAG = "failed a test";
const SURVIVED_TAG = "passed every test";

type Branch = {
    from: Vec3;
    to: Vec3;
    bend: Vec3;
    depth: number;
    alive: boolean;
    azimuth: number;
    start: number;
    end: number;
    parent: number;
};

function rng(seed: number) {
    let state = seed;
    return () => {
        state = (state * 1664525 + 1013904223) % 4294967296;
        return state / 4294967296;
    };
}

function growTree(seed: number) {
    const next = rng(seed);
    const branches: Branch[] = [];
    const sprout = (parent: number, depth: number, azimuth: number) => {
        const from = parent < 0 ? ROOT : branches[parent]!.to;
        const tilt = rad(TREE.tilts[depth]! + (next() - 0.5) * 14);
        const length = TREE.lengths[depth]! * (0.85 + next() * 0.3);
        const to: Vec3 = [
            from[0] + Math.sin(tilt) * Math.cos(azimuth) * length,
            from[1] + Math.sin(tilt) * Math.sin(azimuth) * length,
            from[2] + Math.cos(tilt) * length,
        ];
        const bend: Vec3 = [
            lerp(from[0], to[0], 0.5),
            lerp(from[1], to[1], 0.5),
            lerp(from[2], to[2], 0.5) + length * 0.18,
        ];
        const alive = depth === 0 || next() < TREE.survival;
        const start = TREE.growFrom + depth * TREE.growStep + (next() - 0.5) * 0.04;
        const own =
            branches.push({
                from,
                to,
                bend,
                depth,
                alive,
                azimuth,
                start,
                end: start + TREE.growStep,
                parent,
            }) - 1;
        if (!alive || depth === LAST_DEPTH) return;
        const count = depth === 0 || next() < 0.55 ? 3 : 2;
        for (let child = 0; child < count; child++) {
            const fan =
                depth === 0
                    ? (child * Math.PI * 2) / count
                    : (child - (count - 1) / 2) * rad(TREE.spread);
            sprout(own, depth + 1, azimuth + fan + (next() - 0.5) * rad(20));
        }
    };
    sprout(-1, 0, next() * Math.PI * 2);
    return branches;
}

function plantTree() {
    for (let seed = 1; seed < 500; seed++) {
        const branches = growTree(seed);
        const leaves = branches.filter((branch) => branch.alive && branch.depth === LAST_DEPTH);
        if (leaves.length >= 10 && leaves.length <= 16 && branches.length <= 80) return branches;
    }
    return growTree(1);
}

function along({ from, bend, to }: Branch, s: number): Vec3 {
    const w = 1 - s;
    return [
        w * w * from[0] + 2 * w * s * bend[0] + s * s * to[0],
        w * w * from[1] + 2 * w * s * bend[1] + s * s * to[1],
        w * w * from[2] + 2 * w * s * bend[2] + s * s * to[2],
    ];
}

export function mountSelectionTree(els: FigureEls): FigureHandle {
    const bag = disposer();
    const root = prepareStage(els, bag, WIDTH, HEIGHT);

    const planted = plantTree();
    const camera = Cam(CAMERA.az, CAMERA.k, CAMERA.scale);
    fit(camera, [ROOT, ...planted.map((branch) => branch.to)], WIDTH / 2, HEIGHT / 2);
    const scene: Scene = { P: proj(camera), front: facing(camera) };
    const { P } = scene;

    const soil = mk("g", {}, root);
    SOIL_RADII.forEach((radius) =>
        mk(
            "path",
            {
                d: poly(ringAt(P, circ(radius), ROOT[2])),
                class: "nf",
                "stroke-dasharray": "1 3",
            },
            soil,
        ),
    );

    const wood = mk("g", {}, root);
    const branches = planted.map((branch) => ({
        ...branch,
        path: mk(
            "path",
            { class: "nf hi", style: `stroke-width:${TREE.widths[branch.depth]}px` },
            wood,
        ),
        tick: branch.alive
            ? null
            : mk(
                  "path",
                  {
                      class: "nf",
                      d: seg(
                          P(
                              branch.to[0] - Math.sin(branch.azimuth) * 4,
                              branch.to[1] + Math.cos(branch.azimuth) * 4,
                              branch.to[2],
                          ),
                          P(
                              branch.to[0] + Math.sin(branch.azimuth) * 4,
                              branch.to[1] - Math.cos(branch.azimuth) * 4,
                              branch.to[2],
                          ),
                      ),
                  },
                  wood,
              ),
        lit: false,
    }));
    const leaves = branches
        .filter((branch) => branch.alive && branch.depth === LAST_DEPTH)
        .map((branch) => {
            const card = solid(root);
            card.sil.classList.add("filled", "leaf");
            return { branch, card };
        });

    const labels = mk("g", {}, root);
    const failedBranch = branches
        .filter((branch) => !branch.alive && branch.depth >= 2)
        .sort((a, b) => P(a.to[0], a.to[1], a.to[2])[0] - P(b.to[0], b.to[1], b.to[2])[0])[0]!;
    const survivedLeaf = leaves
        .slice()
        .sort(
            (a, b) =>
                P(a.branch.to[0], a.branch.to[1], a.branch.to[2])[1] -
                P(b.branch.to[0], b.branch.to[1], b.branch.to[2])[1],
        )[0]!;
    const failedTag = tag(labels, scene, failedBranch.to, FAILED_TAG, 22);
    const survivedTag = tag(
        labels,
        scene,
        [
            survivedLeaf.branch.to[0],
            survivedLeaf.branch.to[1],
            survivedLeaf.branch.to[2] + LEAF.thickness,
        ],
        SURVIVED_TAG,
        28,
    );
    survivedTag.label.classList.add("on");

    function showTag({ label, leader }: ReturnType<typeof tag>, amount: number) {
        setOpacity(label, amount);
        setOpacity(leader, amount);
    }

    function render(growing: number) {
        branches.forEach((branch) => {
            const grown = smooth(
                clamp((growing - branch.start) / (branch.end - branch.start), 0, 1),
            );
            if (grown <= 0) {
                branch.path.setAttribute("d", "");
                branch.tick?.setAttribute("opacity", "0");
                return;
            }
            const points = Array.from({ length: BRANCH_SAMPLES + 1 }, (_, k) => {
                const point = along(branch, (grown * k) / BRANCH_SAMPLES);
                return P(point[0], point[1], point[2]);
            });
            branch.path.setAttribute("d", open(points));
            const done = clamp((growing - branch.end) / 0.04, 0, 1);
            branch.tick?.setAttribute("opacity", String(done));
            branch.path.classList.toggle("hi", branch.alive || done < 1);
        });

        leaves.forEach(({ branch, card }) => {
            const land = smooth(clamp((growing - branch.end - 0.02) / TREE.leafFlight, 0, 1));
            branch.lit = land >= 1;
            setOpacity(card.g, land > 0 ? 1 : 0);
            const scale = lerp(0.05, 1, land);
            slab(
                card,
                scene,
                [branch.to[0], branch.to[1]],
                LEAF.halfX * scale,
                LEAF.halfY * scale,
                branch.to[2],
                LEAF.thickness * scale,
                1.2 * scale,
            );
        });

        for (let depth = LAST_DEPTH; depth >= 0; depth--) {
            branches
                .filter((branch) => branch.depth === depth)
                .forEach((branch) => {
                    if (depth < LAST_DEPTH) {
                        branch.lit = branches.some(
                            (child) => branches[child.parent] === branch && child.lit,
                        );
                    }
                    branch.path.classList.toggle("accent", branch.lit);
                });
        }

        showTag(failedTag, clamp((growing - failedBranch.end) / 0.05, 0, 1));
        showTag(
            survivedTag,
            clamp((growing - survivedLeaf.branch.end - 0.02 - TREE.leafFlight) / 0.05, 0, 1),
        );
    }

    let elapsed = 0;
    const loop = register(els.stage, (dt) => {
        elapsed = reducedMotion() ? GROW_SECONDS : elapsed + dt;
        const growing = clamp(elapsed / GROW_SECONDS, 0, 1);
        render(growing);
        return growing < 1;
    });
    bag.add(loop.unregister);

    return { set: () => {}, destroy: bag.dispose };
}
