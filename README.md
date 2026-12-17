# How particles work

[![A sphere of cells that compare notes with their three neighbours by one fixed rule](assets/explainer.jpg)](https://particles.floatingpragma.ai/)

**[particles.floatingpragma.ai](https://particles.floatingpragma.ai/)** is a visual explainer of the stable particles of
Observer Patch Holography (OPH) on the reciprocal seam law. The screen starts uniformly random. Its cells compare notes
with their three neighbours and repair by one fixed rule, and the particles are what repair cannot remove. The rule
runs in the browser.

1. **How particles work.** One pass of the law over a sphere of 320 cells, checked against the recorded sphere.
2. **What repair cannot remove.** A double evens out, and a single unit moves whole, by a coin.
3. **Read from outside.** The notes on the seams around any ring add up to the charge inside.
4. **A particle keeps a beat.** Two unlike charges left unread swing between both orders, and one ignored copy stops
   the swing. The 352 archived pairs are drawn with their simulated rates.
5. **Larger bodies.** Nine cells keep one charge profile: a positive centre, two negative shells and a positive rim.
6. **From the surface to the inside.** The patch around an observer is its history, read as a quantum field. The same
   records, read by that observer, give a ball of space around itself, and the pattern appears there at a range and a
   bearing.

**From a defect to a particle.** Three pictures, one for each level of description, each labelled with its standing.

- **1 · Substrate.** A sphere of 1,280 or 5,120 cells starts uniformly random and runs one pass of the law in the
  browser, checked against the recorded sphere. What stays is marked: the charges, the pairs 0 and −1 a double evens
  out into, and the singles a coin moves whole. Tap a cell: the notes on its three seams equal the change of its charge.
- **2a · Observer measurements and effective fields.** The patch of observer P, its history read as a field in two
  directions of space and one of time, holds the pair of step 4 as a source with whole-unit flux. What P can expect of
  the pair is a state. A reading follows Born's rule and Lüders' rule, and one copied record stops the swing.
- **2b · Shared reconstruction.** Observers P and Q each grow a ball of space, one shell per tick of its own count. With
  one observer's count alone the pair lies anywhere in that observer's ball. Once both hold their records, it sits at
  one place they share.

7. **What is known, what is open.** What observers read from their records, and the comparison that would decide each
   open question.

**Where particles live.** Six pictures follow the chain from the screen to gravity: native observers on the screen; the
patch of each observer, its history, read as a quantum field in two directions of space and one of time; the ball of
space that grows out of the observer's own frame, one shell per tick of its own clock; the screen as the horizon of a
de Sitter static patch; the area limit of every surface, which makes volumes contract; and Einstein's equation, read by
observers in ten states of motion. Each picture carries its standing: proved, machine-checked, recorded, prepared or
open. The page closes with the five parts of Observer Patch Holography and the established work it builds on.

Every step has a **?** that gives the intuition in plain words first, then the precise statement with its proof,
machine-checked theorem, reading or Collider replay.

## Build and check

```sh
python tools/export_data.py --law RER_CHECKOUT --collider COLLIDER_CHECKOUT   # web/data from the law's own code
python tools/build_page.py                    # web/index.html, the six pictures of tools/chain.py and the companion files
node tools/test_law.mjs                       # the browser port against the Python law
node tools/test_data.mjs                      # the pictures against the exported readings
python tools/check_text.py --source RER_CHECKOUT:lean/repo
python tools/check_page.py SCREENSHOT_DIR     # headless: every step at desktop and phone width, no console errors
```

`RER_CHECKOUT` is a checkout of [observer-patch-holography](https://github.com/FloatingPragma/observer-patch-holography)
and `COLLIDER_CHECKOUT` one of [large-defect-collider](https://github.com/muellerberndt/large-defect-collider). The
folder `web/` is the site. The branch `gh-pages` serves it.

## Sources

- [Particles from Observer Consistency: The Excitations of the Reciprocal Seam Law](https://github.com/FloatingPragma/observer-patch-holography/blob/main/paper/deriving_the_particle_zoo_from_observer_consistency.pdf), the paper
- [Standard Model Gauge Structure under Complete-Response and Observer-Transport Premises](https://github.com/FloatingPragma/observer-patch-holography/blob/main/paper/deriving_standard_model_gauge_structure_from_observer_overlap_consistency.pdf), the gauge paper
- [Recovering Observer Spacetime and Einstein Dynamics from Overlap Consistency](https://github.com/FloatingPragma/observer-patch-holography/blob/main/paper/recovering_observer_spacetime_and_einstein_dynamics_from_overlap_consistency.pdf), the spacetime paper
- [Observers Who Read Their Universe into Existence](https://github.com/FloatingPragma/observer-patch-holography/blob/main/flagship/from_observer_consensus_to_standard_physics.pdf), the flagship paper
- [The reciprocal seam law](https://github.com/FloatingPragma/observer-patch-holography/blob/main/model/candidate_laws/reciprocal_seam_v5/README.md)
- [Large Defect Collider](https://ldc.floatingpragma.ai/), the archived run and its replays
- [Observer Patch Holography](https://floatingpragma.ai/oph/)

Contact: [info@floatingpragma.ai](mailto:info@floatingpragma.ai)
