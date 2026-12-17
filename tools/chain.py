"""The six pictures of "Where particles live": from the screen to gravity, drawn as static SVG.

Every picture belongs to one observer P. There is no time axis and no container: shells are ticks of P's own clock,
the horizon is the screen as P reads it, and a second observer Q agrees with P where their records compare.
"""
from __future__ import annotations

import math

W, H = 240, 160
GLOW, TEAL, BLUE, VIOLET, AMBER, FAINT, EDGE = "#5ff2dc", "#13b5a3", "#338ced", "#9887ef", "#ffc25c", "#6b7a93", "#2a3750"
LOADS = ("#142033", "#338ced", "#cfe3ff")


def f(x):
    return f"{x:.1f}".rstrip("0").rstrip(".")


def svg(body, label, defs=""):
    return (f'<svg viewBox="0 0 {W} {H}" role="img" aria-label="{label}">'
            + (f"<defs>{defs}</defs>" if defs else "") + body + "</svg>")


def text(x, y, s, size=8.5, fill=FAINT, anchor="middle", extra=""):
    return (f'<text x="{f(x)}" y="{f(y)}" font-size="{size}" fill="{fill}" text-anchor="{anchor}" '
            f'font-family="ui-monospace,SF Mono,Menlo,monospace"{extra}>{s}</text>')


def icosphere(level=2):
    t = (1 + 5 ** 0.5) / 2
    v = [(-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0), (0, -1, t), (0, 1, t), (0, -1, -t), (0, 1, -t),
         (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1)]
    v = [tuple(c / math.sqrt(sum(d * d for d in p)) for c in p) for p in v]
    faces = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6),
             (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10),
             (8, 6, 7), (9, 8, 1)]
    tris = [tuple(v[i] for i in fc) for fc in faces]
    for _ in range(level):
        out = []
        for a, b, c in tris:
            def mid(p, q):
                m = [(p[i] + q[i]) / 2 for i in range(3)]
                n = math.sqrt(sum(x * x for x in m))
                return tuple(x / n for x in m)
            ab, bc, ca = mid(a, b), mid(b, c), mid(c, a)
            out += [(a, ab, ca), (b, bc, ab), (c, ca, bc), (ab, bc, ca)]
        tris = out
    return tris


def rotate(p, ax, ay):
    x, y, z = p
    y, z = y * math.cos(ax) - z * math.sin(ax), y * math.sin(ax) + z * math.cos(ax)
    x, z = x * math.cos(ay) + z * math.sin(ay), -x * math.sin(ay) + z * math.cos(ay)
    return x, y, z


def screen():
    """The level-2 sphere of 320 cells, each empty, with one unit or with two, and one native observer marked."""
    cx, cy, r = 120, 80, 64
    parts, marked = [], None
    for n, tri in enumerate(icosphere(2)):
        pts = [rotate(p, 0.42, 0.31) for p in tri]
        z = sum(p[2] for p in pts) / 3
        if z <= 0.02:
            continue
        load = (n * 2654435761 >> 7) % 7
        load = 0 if load == 0 else 2 if load == 6 else 1
        d = " ".join(f"{f(cx + r * x)},{f(cy - r * y)}" for x, y, _ in pts)
        shade = 0.45 + 0.55 * z
        parts.append(f'<polygon points="{d}" fill="{LOADS[load]}" fill-opacity="{shade:.2f}" stroke="#0a1220" stroke-width="0.6"/>')
        if marked is None and z > 0.93:
            marked = d
    parts.append(f'<polygon points="{marked}" fill="none" stroke="{GLOW}" stroke-width="1.8" stroke-linejoin="round"/>')
    mx = sum(float(q.split(",")[0]) for q in marked.split()) / 3
    my = sum(float(q.split(",")[1]) for q in marked.split()) / 3
    body = (f'<circle cx="{cx}" cy="{cy}" r="{r + 6}" fill="url(#halo)"/>' + "".join(parts)
            + f'<circle cx="{f(mx)}" cy="{f(my)}" r="2.2" fill="{GLOW}"/>'
            + text(mx + 9, my + 3, "P", 9, "#e8eef8", "start", ' paint-order="stroke" stroke="#070b12" stroke-width="2.5"'))
    defs = (f'<radialGradient id="halo"><stop offset="0.82" stop-color="{BLUE}" stop-opacity="0.18"/>'
            f'<stop offset="1" stop-color="{BLUE}" stop-opacity="0"/></radialGradient>')
    return svg(body, "A sphere of 320 cells, each empty or holding one or two units, with one native observer marked", defs)


def patch():
    """A patch of triangular cells around P, shaded like a wave, with the cells within one, two and three contacts."""
    cx, cy, a = 120, 80, 13.0
    h = a * math.sqrt(3) / 2
    parts = []
    for row in range(-7, 8):
        for col in range(-12, 13):
            up = (row + col) % 2 == 0
            x0, y0 = cx + col * a / 2, cy + row * h
            pts = ([(x0, y0 - h / 2), (x0 - a / 2, y0 + h / 2), (x0 + a / 2, y0 + h / 2)] if up else
                   [(x0, y0 + h / 2), (x0 - a / 2, y0 - h / 2), (x0 + a / 2, y0 - h / 2)])
            d = math.hypot(x0 - cx, y0 - cy)
            if d > 66:
                continue
            wave = 0.5 + 0.5 * math.cos(0.15 * (x0 - cx) - 0.10 * (y0 - cy))
            fade = max(0.0, 1 - d / 72)
            op = 0.08 + 0.72 * wave * fade
            parts.append(f'<polygon points="{" ".join(f"{f(x)},{f(y)}" for x, y in pts)}" fill="{BLUE}" '
                         f'fill-opacity="{op:.2f}" stroke="#0a1220" stroke-width="0.5"/>')
    rings = ""
    for k, op in ((1, 0.95), (2, 0.75), (3, 0.55)):
        rad = 4 + k * 15
        pts = " ".join(f"{f(cx + rad * math.cos(math.pi / 6 + i * math.pi / 3))},{f(cy + rad * math.sin(math.pi / 6 + i * math.pi / 3))}"
                       for i in range(6))
        rings += f'<polygon points="{pts}" fill="none" stroke="{GLOW}" stroke-width="1.2" stroke-dasharray="3 2.5" opacity="{op}"/>'
        rings += text(cx, cy - rad - 2.5, str(k), 7.5, GLOW, "middle",
                      f' opacity="{op}" paint-order="stroke" stroke="#070b12" stroke-width="2.5"')
    body = ("".join(parts) + rings + f'<circle cx="{cx}" cy="{cy}" r="3" fill="{GLOW}"/>'
            + text(cx + 7, cy + 3, "P", 9, "#e8eef8", "start", ' paint-order="stroke" stroke="#070b12" stroke-width="2.5"')
            + text(232, 18, "contacts from P", 7.5, GLOW, "end"))
    return svg(body, "A patch of cells around observer P, shaded like a wave, with the cells within one, two and three contacts outlined")


def ball():
    """Shells of P's ball, one per tick of P's clock, and a lasting pattern at a range and a bearing."""
    cx, cy = 132, 84
    body = f'<circle cx="{cx}" cy="{cy}" r="62" fill="url(#ballfill)"/>'
    for k in range(1, 5):
        r = 12 * k + 6
        op = 1.0 - 0.18 * k
        body += f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="none" stroke="{GLOW}" stroke-width="1" opacity="{op:.2f}"/>'
        body += text(cx + r * math.cos(math.radians(205)) - 2, cy - r * math.sin(math.radians(205)) + 3, str(k), 7.5, GLOW, "end",
                     f' opacity="{op + 0.1:.2f}"')
    ang, rng = math.radians(40), 42
    ux, uy = math.cos(ang), -math.sin(ang)
    px, py = cx + rng * ux, cy + rng * uy
    mx, my = cx + 20 * ux + 5 * uy, cy + 20 * uy - 5 * ux
    body += (f'<line x1="{cx}" y1="{cy}" x2="{cx + 66}" y2="{cy}" stroke="{FAINT}" stroke-width="0.6" stroke-dasharray="1.5 2.5"/>'
             f'<line x1="{cx}" y1="{cy}" x2="{f(px)}" y2="{f(py)}" stroke="{AMBER}" stroke-width="1.1" stroke-dasharray="3 2"/>'
             f'<path d="M{cx + 16} {cy} A16 16 0 0 0 {f(cx + 16 * ux)} {f(cy + 16 * uy)}" fill="none" stroke="{AMBER}" stroke-width="1"/>'
             f'<circle cx="{f(px)}" cy="{f(py)}" r="5" fill="#0c121c" stroke="{AMBER}" stroke-width="1.6"/>'
             f'<circle cx="{f(px)}" cy="{f(py)}" r="1.6" fill="{AMBER}"/>'
             + text(px + 9, py - 5, "pattern", 8, AMBER, "start")
             + text(cx + 21, cy + 11, "bearing", 7.5, AMBER, "start")
             + text(mx, my, "range", 7.5, AMBER, "middle", f' transform="rotate(-40 {mx:.1f} {my:.1f})"'))
    # P and its own clock
    body += (f'<circle cx="{cx}" cy="{cy}" r="3" fill="{GLOW}"/>' + text(cx - 6, cy - 6, "P", 9, "#e8eef8", "end")
             + f'<g transform="translate(26 30)"><circle r="11" fill="#0c121c" stroke="{GLOW}" stroke-width="1"/>'
             f'<path d="M0 0V-7M0 0L5 3" stroke="{GLOW}" stroke-width="1.2" stroke-linecap="round"/></g>'
             + text(8, 54, "P's clock", 7.5, GLOW, "start") + text(8, 64, "shell k:", 7, FAINT, "start")
             + text(8, 73, "tick k", 7, FAINT, "start"))
    defs = (f'<radialGradient id="ballfill"><stop offset="0" stop-color="{TEAL}" stop-opacity="0.30"/>'
            f'<stop offset="1" stop-color="{TEAL}" stop-opacity="0.02"/></radialGradient>')
    return svg(body, "Observer P's ball: one shell for each tick of P's own clock, and a lasting pattern at a range and a bearing", defs)


def desitter():
    """P's ball ends at the screen, read as its horizon; Q's ball overlaps P's where their records compare."""
    cx, cy = 112, 82
    qx, qy, qr = 144, 66, 30
    body = (f'<circle cx="{cx}" cy="{cy}" r="70" fill="none" stroke="{VIOLET}" stroke-width="1.4" stroke-dasharray="5 3"/>'
            + text(cx, cy - 74, "screen = P's horizon", 8, VIOLET)
            + f'<circle cx="{cx}" cy="{cy}" r="50" fill="url(#pball)" stroke="{GLOW}" stroke-width="1"/>'
            + f'<circle cx="{qx}" cy="{qy}" r="{qr}" fill="url(#qball)" stroke="#e8eef8" stroke-width="0.9" stroke-opacity="0.55"/>'
            + f'<circle cx="{qx}" cy="{qy}" r="{qr}" fill="{GLOW}" fill-opacity="0.22" clip-path="url(#inP)"/>')
    for a in (math.radians(150), math.radians(215), math.radians(275), math.radians(95)):
        body += (f'<line x1="{f(cx + 53 * math.cos(a))}" y1="{f(cy + 53 * math.sin(a))}" x2="{f(cx + 63 * math.cos(a))}" '
                 f'y2="{f(cy + 63 * math.sin(a))}" stroke="{GLOW}" stroke-width="1" marker-end="url(#tip)" opacity="0.75"/>')
    body += (f'<circle cx="{cx}" cy="{cy}" r="3" fill="{GLOW}"/>' + text(cx - 6, cy + 13, "P", 9, "#e8eef8")
             + f'<circle cx="{qx}" cy="{qy}" r="2.6" fill="#e8eef8"/>' + text(qx + 6, qy - 5, "Q", 9, "#e8eef8", "start")
             + text(qx - 8, qy + 22, "shared", 7.5, GLOW)
             + text(206, 150, "Λ = 12π/A", 9.5, "#e8eef8", "middle"))
    defs = (f'<radialGradient id="pball"><stop offset="0" stop-color="{TEAL}" stop-opacity="0.32"/>'
            f'<stop offset="1" stop-color="{TEAL}" stop-opacity="0.06"/></radialGradient>'
            f'<radialGradient id="qball"><stop offset="0" stop-color="#e8eef8" stop-opacity="0.16"/>'
            f'<stop offset="1" stop-color="#e8eef8" stop-opacity="0.03"/></radialGradient>'
            f'<clipPath id="inP"><circle cx="{cx}" cy="{cy}" r="50"/></clipPath>'
            f'<marker id="tip" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto">'
            f'<path d="M0 0L6 3L0 6z" fill="{GLOW}"/></marker>')
    return svg(body, "P's ball grows until it meets the screen, which P reads as its horizon; Q's ball overlaps P's where their records compare", defs)


def surface():
    """The records of a ball sit on its boundary; entropy that enters at fixed volume costs area."""
    cx, cy, r0, r1 = 120, 80, 64, 52
    body = f'<circle cx="{cx}" cy="{cy}" r="{r0}" fill="none" stroke="{FAINT}" stroke-width="1" stroke-dasharray="3 3"/>'
    body += f'<circle cx="{cx}" cy="{cy}" r="{r1}" fill="url(#sball)"/>'
    n = 40
    for i in range(n):
        a = 2 * math.pi * i / n
        x, y = cx + r1 * math.cos(a), cy + r1 * math.sin(a)
        body += (f'<rect x="{f(x - 2.6)}" y="{f(y - 2.6)}" width="5.2" height="5.2" rx="0.8" fill="{TEAL}" fill-opacity="0.85" '
                 f'transform="rotate({f(math.degrees(a))} {f(x)} {f(y)})"/>')
    for a in (30, 120, 210, 300):
        t = math.radians(a)
        body += (f'<line x1="{f(cx + (r0 - 1) * math.cos(t))}" y1="{f(cy + (r0 - 1) * math.sin(t))}" '
                 f'x2="{f(cx + (r1 + 6) * math.cos(t))}" y2="{f(cy + (r1 + 6) * math.sin(t))}" stroke="{GLOW}" stroke-width="1" marker-end="url(#tip2)"/>')
    for x, y in ((112, 74), (128, 88), (108, 96), (131, 72), (120, 84), (100, 82), (138, 98), (118, 104)):
        body += f'<circle cx="{x}" cy="{y}" r="2.3" fill="{AMBER}"/>'
    body += text(cx, cy - 18, "entropy in", 7.5, AMBER) + text(204, 150, "area pays", 8, GLOW) + text(36, 18, "records on", 7.5, TEAL, "start") + text(36, 27, "the surface", 7.5, TEAL, "start")
    defs = (f'<radialGradient id="sball"><stop offset="0" stop-color="{AMBER}" stop-opacity="0.16"/>'
            f'<stop offset="1" stop-color="{TEAL}" stop-opacity="0.05"/></radialGradient>'
            f'<marker id="tip2" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto">'
            f'<path d="M0 0L6 3L0 6z" fill="{GLOW}"/></marker>')
    return svg(body, "A ball whose records sit on its boundary; entropy enters, and the boundary contracts", defs)


def einstein():
    """Ten observers in different states of motion read small balls through one event."""
    cx, cy = 120, 70
    body = f'<circle cx="{cx}" cy="{cy}" r="34" fill="url(#eball)" stroke="{GLOW}" stroke-width="1"/>'
    for i in range(10):
        a = math.radians(i * 36 + 9)
        ln = 40 + 10 * ((i * 7) % 3)
        body += (f'<line x1="{f(cx + 6 * math.cos(a))}" y1="{f(cy + 6 * math.sin(a))}" x2="{f(cx + ln * math.cos(a))}" '
                 f'y2="{f(cy + ln * math.sin(a))}" stroke="{VIOLET}" stroke-width="1.1" marker-end="url(#tip3)" opacity="0.9"/>')
    body += (f'<circle cx="{cx}" cy="{cy}" r="3.4" fill="{AMBER}"/>'
             + f'<text x="{cx}" y="148" font-size="11.5" fill="#e8eef8" text-anchor="middle" font-family="Georgia,Times New Roman,serif" font-style="italic">'
             f'G<tspan font-size="8" dy="3">ab</tspan><tspan dy="-3"> + Λg</tspan><tspan font-size="8" dy="3">ab</tspan>'
             f'<tspan dy="-3"> = 8πG T</tspan><tspan font-size="8" dy="3">ab</tspan></text>')
    defs = (f'<radialGradient id="eball"><stop offset="0" stop-color="{TEAL}" stop-opacity="0.28"/>'
            f'<stop offset="1" stop-color="{TEAL}" stop-opacity="0.04"/></radialGradient>'
            f'<marker id="tip3" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="5" markerHeight="5" orient="auto">'
            f'<path d="M0 0L6 3L0 6z" fill="{VIOLET}"/></marker>')
    return svg(body, "Ten observers in different states of motion read small balls through one event, and the balance gives Einstein's equation", defs)


PICTURES = [screen, patch, ball, desitter, surface, einstein]
