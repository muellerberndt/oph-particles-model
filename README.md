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
6. **From the surface to the inside.** The same records, read by an observer as a ball of space around itself.
7. **What is known, what is open.** Rest masses are not known yet, and the page says why.

Every step has a **?** that gives the intuition in plain words first, then the precise statement with its proof,
machine-checked theorem, reading or Collider replay.

## Build and check

```sh
python tools/export_data.py --law RER_CHECKOUT --collider COLLIDER_CHECKOUT   # web/data from the law's own code
python tools/build_page.py                    # web/index.html and the companion files
node tools/test_law.mjs                       # the browser port against the Python law
node tools/test_data.mjs                      # the pictures against the exported readings
python tools/check_text.py --source RER_CHECKOUT:lean/repo
python tools/check_page.py SCREENSHOT_DIR     # headless: every step at desktop and phone width, no console errors
```

`RER_CHECKOUT` is a checkout of [observer-patch-holography](https://github.com/FloatingPragma/observer-patch-holography)
and `COLLIDER_CHECKOUT` one of [large-defect-collider](https://github.com/muellerberndt/large-defect-collider). The
folder `web/` is the site. The branch `gh-pages` serves it.

## Sources

- [Particles from Observer Consistency](https://github.com/FloatingPragma/observer-patch-holography/blob/main/paper/deriving_the_particle_zoo_from_observer_consistency.pdf), the paper
- [The reciprocal seam law](https://github.com/FloatingPragma/observer-patch-holography/blob/main/model/candidate_laws/reciprocal_seam_v5/README.md)
- [Large Defect Collider](https://ldc.floatingpragma.ai/), the archived run and its replays
- [Observer Patch Holography](https://floatingpragma.ai/oph/)

Contact: [info@floatingpragma.ai](mailto:info@floatingpragma.ai)
