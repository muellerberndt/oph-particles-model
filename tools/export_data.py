"""Export the numbers that the site shows from the law and its published readings.

    python tools/export_data.py --law PATH --collider PATH

PATH of the law is a checkout of github.com/FloatingPragma/observer-patch-holography, PATH of the Collider a checkout
of github.com/muellerberndt/large-defect-collider. The script runs the law's own Python code and writes

* web/data/pairs.json      the 352 closed pairs: homes, charges and simulated rates
* web/data/nine.json       the state of nine neighbouring homes, neutral and with charge +1
* web/data/inside.json     a sample of shared homes: place on the surface, counts and reconstructed coordinates
* tools/fixtures/law.json  what the browser port of the law has to reproduce
"""
from __future__ import annotations

import argparse
import gzip
import importlib
import json
import sys
from hashlib import sha256
from itertools import permutations
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "web" / "data"
LAW = "model.candidate_laws.reciprocal_seam_v5"


def dump(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(value, separators=(",", ":"), ensure_ascii=False) + "\n"
    path.write_text(text)
    print(f"{path.relative_to(ROOT)}  {len(text):,} bytes  {len(gzip.compress(text.encode())):,} gzipped")


def law(name):
    return importlib.import_module(f"{LAW}.{name}")


def digest(values, kind):
    return sha256(np.ascontiguousarray(np.asarray(values, dtype=kind)).tobytes()).hexdigest()


def fixture():
    """One pass on the four recorded spheres, every single write, and the free evolution of one contact."""
    dynamics, spheres = law("dynamics"), law("spheres")
    levels = {}
    for level in (1, 2, 3, 4):
        board = spheres.preparation(level)
        rows, visits, electric, ports = spheres.sharp_pass(board)
        _, _, _, stats = spheres.measured(board, rows, visits, electric)
        depth = np.ascontiguousarray(board["primary_rows"][:, 8:14]).view("<u2")
        levels[level] = dict(
            cells=len(rows),
            neighbours=digest(board["neighbors"], "<u4"),
            reverse=digest(board["reverse"], "u1"),
            enrolled=digest(depth > 0, "u1"),
            start=digest(visits[:, 0], "u1"),
            end=digest(visits[:, 1], "u1"),
            incoming=digest(visits[:, 2:5], "u1"),
            outgoing=digest(visits[:, 5:8], "u1"),
            coin=digest(visits[:, 8:11], "u1"),
            seams=digest(electric[:, :3], "i1"),
            charge_change=digest(electric[:, 6].astype(int) - electric[:, 5], "i1"),
            contacts=sum(stats["equal_strict_odd_abstained"][:3]),
            equal_strict_odd=stats["equal_strict_odd_abstained"][:3],
            exchanges=stats["odd_exchanges"],
            strict_left=stats["residual_strict"],
        )
    writes = [
        [a, b, e, [[t.left, t.right, t.flux, t.collar[0] if t.collar else None, round(t.amplitude.real, 12)]
                   for t in dynamics.write(a, b, e)]]
        for a, b in dynamics.STOCKS for e in range(-6, 7)
    ]
    free = {}
    for name, (a, b) in {"1": (1, 4), "3": (5, 4), "4": (5, 1)}.items():
        rates = []
        for n in range(0, 261):
            state = dynamics.release(dynamics.launch((a, b), (0,)), [(0, 1)], n)
            rates.append(float(sum(abs(z) ** 2 for (w, _, _), z in state.items() if w == (b, a))))
        free[name] = rates
    dump(ROOT / "tools/fixtures/law.json", dict(levels=levels, writes=writes, free=free))


def pairs(collider):
    source = json.loads((Path(law("dynamics").__file__).parent / "openwave/row_04/pair_window.json").read_bytes())
    bank = json.loads((collider / "docs/LSS/data/reciprocal_seam_v5/world/mass-pairs.json").read_bytes())
    n = source["trials"]
    assert n == 2**48 and len(source["samples"]) == 352 == len(bank["records"])
    assert source["columns"] == ["home", "neighbour", "initial_thirds", "other_thirds", "first", "second",
                                 "free_103", "free_257", "copy_once_257"]
    rows = []
    for s, r in zip(source["samples"], bank["records"], strict=True):
        assert s[:2] == r["homes"] and s[2:4] == r["charges"]
        rows.append([*s[:4], *[round(x / n, 8) for x in s[4:]]])
    dump(DATA / "pairs.json", dict(
        manifest=source["manifest"], trials="2^48 simulated copies per rate",
        columns=["home", "neighbour", "charge", "neighbour_charge", "visit_1", "visit_2", "visit_103", "visit_257",
                 "visit_257_after_one_copy"], rows=rows))
    return bank


def nine():
    """The stationary state of least cost on nine mobile homes. Each home set is prepared, the tenth is held."""
    profile, source = law("openwave.row_14.profile"), law("base.nine")
    split = law("openwave.row_13.projected_split")
    embed = law("openwave.row_13.embedding")
    g = source.guide(False)
    ref = json.loads(profile.METER.read_bytes())
    receipt = json.loads((profile.HERE / "profile.json").read_bytes())
    frame = embed.colour_frame(g)
    colours = sorted(set(permutations((1, 1, 2, 2, 3, 3))))
    out = dict(manifest=receipt["manifest"], homes=ref["holders"][:9],
               colours=["".join(map(str, c)) for c in colours], frame=np.round(frame, 9).tolist())
    reg, radii = split.register()
    for name, held in (("N", 4), ("P", 5)):
        v, _ = profile.line(g, ref, name, held)
        keep = g.data[0][:, 9] == held
        words = g.data[0][keep, :9]
        amp = v.reshape(-1, 5)[keep]
        layout = (abs(amp) ** 2).sum(1)
        charge = np.asarray(law("dynamics").Q)[words] / 3
        mean = layout @ charge
        shell = [float(mean[4])] + [float(mean[4 - k] + mean[4 + k]) for k in range(1, 5)]
        want = np.array(receipt[name]["shell"]) / receipt["unit"]
        assert np.max(abs(np.array(shell) - want)) < 2e-8
        paired, _ = split.events(words, radii)
        rings = split.guard.WORDS[:, :3] == split.guard.WORDS[:, ::-1][:, :3]
        hit = (abs(amp[paired] @ frame[rings.sum(1) != 1].T) ** 2).sum()
        line = json.loads((Path(split.__file__).parent / "projected_split.json").read_bytes())[name]["minimum_line"]
        assert abs(hit - line[0][1] / 1e8) < 2e-8
        both = float((abs(amp[paired]) ** 2).sum())          # two positives at each of three distances, any colours
        assert abs(both - line[0][0] / 1e8) < 2e-8
        out[name] = dict(
            layouts=["".join(map(str, w)) for w in words],
            amplitude=[[[round(float(z.real), 7), round(float(z.imag), 7)] for z in row] for row in amp],
            shell=[round(x, 6) for x in want.tolist()], three_pairs=round(both, 6), three_pairs_tagged=round(float(hit), 6))
    dump(DATA / "nine.json", out)


def centre(key):
    """Place of a cell inside its ancestor sixteen splits above, in units of the edge of one cell."""
    digits = [(key // 4**i) % 4 for i in range(15, -1, -1)]
    a, b, c = np.array([0.0, 0]), np.array([1.0, 0]), np.array([0.5, 3**0.5 / 2])
    for d in digits:
        ab, bc, ca = (a + b) / 2, (b + c) / 2, (c + a) / 2
        a, b, c = [(a, ab, ca), (b, bc, ab), (c, ca, bc), (ab, bc, ca)][d]
    return (a + b + c) / 3 * 2**16


def inside(collider, bank):
    """Real reports: the same homes on the surface and in the coordinates of seven observers."""
    sky = json.loads((collider / "docs/LSS/data/reciprocal_seam_v5/world/sky.json").read_bytes())
    origin = centre(sky["panel"][0])
    anchors = np.array(sky["anchors"])

    def lift(x):
        return [x[0], x[1], x[4], x[3]]      # the wide placement

    rows = []
    for key, load, counts, _, x in sky["rows"]:
        y = np.array(lift(x))
        for t, a in zip(counts, anchors, strict=True):
            assert max(abs(y - lift(a))) == t
        p = centre(key) - origin
        rows.append((key, load, p, y, counts))
    sample = [r for i, r in enumerate(rows) if i % 3 == 0]
    pair = bank["records"][0]
    points = []
    for home, times, coords in zip(pair["homes"], pair["times"], pair["coords"], strict=True):
        v = np.array(coords[2])                                # wide placement seen from observer 0
        a = np.array(lift(anchors[0]))
        b = np.array([0, *v])
        y = b + min(times[0] - b) + a
        for t, o in zip(times, anchors, strict=True):
            assert max(abs(y - lift(o))) == t
        points.append(dict(home=home, surface=[round(float(q), 1) for q in centre(home) - origin],
                           lift=y.tolist(), counts=times))
    dump(DATA / "inside.json", dict(
        manifest=sky["manifest"], shared=sky["total"], stop=sky["stops"][0],
        observers=[dict(home=k, surface=[round(float(q), 1) for q in centre(k) - origin], lift=lift(a), stop=s)
                   for k, a, s in zip(sky["panel"], sky["anchors"], sky["stops"], strict=True)],
        pair=points,
        homes=[[int(round(p[0])), int(round(p[1])), *map(int, y), load] for _, load, p, y, _ in sample]))


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--law", type=Path, required=True)
    p.add_argument("--collider", type=Path, required=True)
    a = p.parse_args()
    sys.dont_write_bytecode = True
    sys.path.insert(0, str(a.law.resolve()))
    bank = pairs(a.collider)
    inside(a.collider, bank)
    nine()
    fixture()


if __name__ == "__main__":
    main()
