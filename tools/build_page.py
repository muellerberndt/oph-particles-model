"""Write the explainer page and its small companions into web/.

    python tools/build_page.py

Every step has a short visible text, a picture that moves, an explanation behind "?" (plain words first, then the
precise statements with their kind and source) and one-click links to the backing. Each statement names its kind:
proved, machine-checked, recorded on the archive, prepared from it, supplied by hand, declared by the law, a test of this
page, or open.
"""
from __future__ import annotations

import html
import json
from pathlib import Path

from chain import PICTURES

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "web"
SITE = "https://particles.floatingpragma.ai/"
RER = "https://github.com/FloatingPragma/observer-patch-holography/blob/main/"
LAW = RER + "model/candidate_laws/reciprocal_seam_v5/"
ROW = LAW + "openwave/"
HOLO = LAW + "research/holography/"
REPO = "https://github.com/muellerberndt/oph-particles-model/blob/main/"
COLLIDER = "https://ldc.floatingpragma.ai/v5/"
PAPER = RER + "paper/deriving_the_particle_zoo_from_observer_consistency.pdf"
EXECUTABLE = RER + "paper/executable_observer_construction.pdf"
SCREEN = RER + "paper/screen_microphysics_and_observer_synchronization.pdf"
SPACETIME = RER + "paper/recovering_observer_spacetime_and_einstein_dynamics_from_overlap_consistency.pdf"
GAUGE = RER + "paper/deriving_standard_model_gauge_structure_from_observer_overlap_consistency.pdf"
FLAGSHIP = RER + "flagship/from_observer_consensus_to_standard_physics.pdf"
STORY = "https://github.com/FloatingPragma/observer-patch-holography#the-story"
BOOK = "https://oph-book.floatingpragma.ai/"
WORLD = COLLIDER + "?mode=world&view=sky"
TITLE = "How particles work · Observer Patch Holography"
DESCRIPTION = ("A visual explainer. Cells on a sphere compare notes with their three neighbours by one fixed rule, "
               "the reciprocal seam law. What repair cannot remove, observers keep finding: the particles. "
               "The rule runs in your browser.")

KINDS = {
    "proved": "Proved", "lean": "Machine-checked", "recorded": "Recorded", "prepared": "Prepared",
    "supplied": "Supplied", "law": "Declared", "test": "Test of this page", "open": "Open", "see": "Look at it",
    "picture": "Drawing",
}
LEGEND = ("Proved: a theorem with its proof in the paper. Machine-checked: the proof runs in Lean. Recorded: read "
          "from the archived run of the level 202 sphere or the complete small spheres. Prepared: simulated "
          "continuations of archived records. Supplied: put in by hand for the experiment. Declared: an input of "
          "the law. Test of this page: a check that the repository of this page runs.")

STEPS = [
    dict(
        id="rule", h=1, kicker="Observer Patch Holography", title="How particles work",
        lead="The screen starts uniformly random, which is to say from nothing. Its cells compare notes with their "
             "three neighbours and repair by one fixed rule. Particles are what repair cannot remove.",
        label="A sphere of 320 cells, each empty, with one unit or with two. Pairs of neighbouring cells light up "
              "as they compare their stocks, and the stocks even out.",
        chips=[("The rule", LAW + "SPEC.md#primary"), ("Paper", PAPER), ("Watch in the Collider", COLLIDER + "?mode=screen"),
               ("From a defect to a particle", "#excitations")],
        plain=[
            "Every cell of the sphere holds nothing, one unit or two. At the start each cell draws its stock at "
            "random, and every one of the seven possible stocks is equally likely. Nobody has arranged anything.",
            "Then neighbours meet, each pair once, in a fixed order. Both write down both stocks. Equal stocks stay. "
            "A full cell beside an empty one ends with one unit each. When the two differ by one unit there is no "
            "fair way to split it, so a coin kept in the seam between them decides who holds the extra unit.",
            "The cells are the native observers, echosahedra: icosahedral cells with twelve ports, three of which "
            "lead to neighbours. They do not think. They read, compare, repair and write, and the laws are what "
            "their repairs leave. Whatever no comparison can even out stays, and the neighbours keep finding it.",
        ],
        precise=[
            ("law", "The rule, complete: seven stocks with loads (0, 1, 1, 1, 1, 1, 2) and charges (0, ⅓, ⅓, ⅓, 0, −1, "
             "−1), the three writes, and the seam reading E′ = E + q(u) − q(a) for the charge that crossed.",
             [("Specification", LAW + "SPEC.md#primary")]),
            ("proved", "Four plain requirements, that a repair be local, conserve the units, be fair to both ends and "
             "write down what it saw, leave one action on the loads: an equal split, or a fair coin for the odd "
             "unit. For each requirement dropped there is a rule that meets the other three.",
             [("Paper on the screen", SCREEN)]),
            ("lean", "Every order of service gives the same journals, on every finite sphere.",
             [("Consensus.lean", LAW + "Consensus.lean")]),
            ("recorded", "One pass serves every contact once. On the four complete spheres of 80 to 5,120 cells it "
             "evens out 2, 10, 44 and 183 full-and-empty pairs and leaves 3, 9, 26 and 100 that met too early. "
             "The sphere shown is the second.", [("Four complete spheres", LAW + "README.md#four-complete-spheres")]),
            ("test", "This page runs the rule in your browser. From the recorded start it reaches the recorded end "
             "in every cell of all four spheres, with the same coins and seam readings as the Python law.",
             [("Port", REPO + "web/js/law.js"), ("Test", REPO + "tools/test_law.mjs")]),
            ("see", "The same pass, contact by contact, on spheres up to level 202.", [("Collider", COLLIDER + "?mode=screen")]),
        ],
        scope="A settled sphere has nothing left to repair. One pass comes close: the few full cells beside empty "
              "ones that are left are marked on the sphere when the pass ends.",
    ),
    dict(
        id="leftover", title="What repair cannot remove",
        lead="A double beside an empty cell evens out into a pair with charges 0 and −1. A single unit cannot be "
             "halved, so it moves whole, by a coin.",
        label="A line of cells: a double and eight empty cells. The contacts are served outward. The double "
              "becomes a pair of single cards, and one single travels along the line by coin tosses. A histogram "
              "collects how far it went, against the proved chances one half, one quarter, one eighth.",
        chips=[("Paper, sections 4 to 6", PAPER), ("Level 202 counts", LAW + "FOUNDATIONS.md#randomness")],
        plain=[
            "A cell with a double holds two cards. When it meets an empty cell the two share, one card each. The "
            "charge was −1 before, so it is −1 after, and of all the cards only a blank one and one of −1 add up to "
            "that. Who got which is written in the seam, and the law keeps both orders until someone reads it.",
            "Two neighbours with one card between them cannot share it. Giving it left is as even as giving it right, "
            "so a fair coin decides. Nobody pushes it. A leftover that cannot be shared wanders and takes its "
            "charge along.",
            "Every write keeps three totals: the colour number, the weak number and the charge. A region whose "
            "totals differ from zero can never be repaired into an empty one. That is selection in its plainest "
            "form: what repair can remove goes, what it cannot remove stays, and nothing has offspring.",
        ],
        precise=[
            ("proved", "What no repair can change: every write keeps the colour number, the weak number and the "
             "charge of the two ends. A region that nothing crosses keeps all three totals.", [("Paper, section 4", PAPER)]),
            ("proved", "Twelve ports that answer faithfully and turn with the cell leave exactly one algebra of forces, "
             "su(3) ⊕ su(2) ⊕ u(1): strong, weak and electromagnetic. On the five levels of a cell their answers "
             "generate the group S(U(3) × U(2)), which sorts the patterns of a cell into six classes. Which global "
             "form loops on physical carriers select is open.", [("Gauge paper", GAUGE), ("Paper, section 9", PAPER)]),
            ("proved", "The only possible pair: a double and an empty cell become the upper single, charge 0, and "
             "the lower single, charge −1. If the pair looks the same under every weak rotation, its state is "
             "(|4,5⟩ − |5,4⟩)/√2.", [("Paper, section 5", PAPER)]),
            ("proved", "The leftover moves whole. On a line of empty cells served outward, a single travels exactly "
             "k contacts with chance 2^−(k+1).", [("Paper, section 6", PAPER)]),
            ("recorded", "The level 202 cut records 11,779,822 such splits. Of its coin tosses 71,534,086 kept the "
             "placement and 71,538,184 exchanged it.", [("Foundations", LAW + "FOUNDATIONS.md#randomness")]),
            ("prepared", "Both orders of a split stay visible. On a line of five archived cells the first cell finds "
             "the charged member with probability 0.526510 when nothing is read, and 0.500000 when the seam was "
             "copied once and the copy thrown away.", [("The two orders", ROW + "action/README.md")]),
            ("test", "The line runs the law's own write. The test of this page checks on 40 random spheres, with "
             "4,000 writes each in random order, that the three totals never change.",
             [("Test", REPO + "tools/test_law.mjs")]),
        ],
        scope="The line is served once, outward, as in the proposition. The totals shown are those of the line.",
    ),
    dict(
        id="charge", title="Read from outside",
        lead="Every card that crosses a seam leaves a note there. The notes around any ring add up to the charge "
             "inside, so the neighbours know a charge without seeing the card.",
        label="A patch of triangular cells with cards. Neighbours write by the law in random order and cards move. "
              "A ring marks a region; the outward seam readings on its rim add up to the charge of the cards "
              "inside. Drag the ring, or focus the picture and use the arrow keys and plus and minus.",
        chips=[("Paper, section 4", PAPER), ("Charge test in the Collider", COLLIDER + "particles-leptons.html#charge-test")],
        plain=[
            "Each time a card crosses a seam, both neighbours note the charge that passed. A seam between two cells "
            "of the ring is read once from each side, with opposite signs, so it cancels. What is left is the rim, "
            "and the rim hears about every card that enters or leaves.",
            "So a ring of neighbours can work out what is inside without stepping in. No swap among the cards "
            "inside can change the total. Only a card that crosses the ring can, and then the ring has seen it.",
            "A charged region is an excitation in the plainest sense: its neighbours read a total that differs "
            "from zero at every later stage, where an empty region gives zero.",
        ],
        precise=[
            ("proved", "Charges come in whole units. The seams pay out exactly the charge of the label that crosses, so no "
             "reading ever holds a fraction of a card, and whether the charge of a region is whole depends only on how "
             "many colours it holds, counted modulo three. The gauge paper proves the same from the group alone.",
             [("Paper, section 4", PAPER), ("Gauge paper", GAUGE)]),
            ("proved", "The neighbours know the charge. Every write keeps, at each end, the outward seam sum minus the "
             "charge. If the two agree at the start, then at every later stage and for every region the outward "
             "readings on its rim add up to the charge inside.", [("Paper, section 4", PAPER)]),
            ("prepared", "Five kinds of single were launched at seven positions on continuations of the level 202 "
             "archive. Observer 0 read the charge from its own records and a second observer checked it at seven "
             "later stops: −1, 0 and +⅓, and every withheld comparison agreed.",
             [("Collider: charge test", COLLIDER + "particles-leptons.html#charge-test")]),
            ("law", "The values −1, 0 and +⅓, their unit and their sign are part of the law. The readings return "
             "them and do not explain them. As a list of charges they are those of the electron, the neutrino and "
             "the down antiquark, and the match is one of charges only.", [("Specification", LAW + "SPEC.md#what-is-declared")]),
            ("test", "The patch starts with seam readings that balance every cell, runs the law's write and recomputes "
             "both sides of the equation after every write.", [("Code", REPO + "web/js/ring.js"), ("Test", REPO + "tools/test_data.mjs")]),
        ],
        scope="The writes on this patch run in random order, again and again. The theorem holds for every write in "
              "every order.",
    ),
    dict(
        id="beat", title="A particle keeps a beat", stage="two",
        lead="Two neighbours hold unlike charges and may trade them while nobody notes it. Their readings swing "
             "between the two orders and never settle. One ignored copy of the order stops the swing.",
        label="Above: two cells with charges −1 and 0, each card drawn as strongly as the chance to find it there, a "
              "clock hand that turns a little more than a quarter per visit, and the chance that cell A finds its "
              "charge changed at the last visits, left unread and with one copy. Below: the simulated rates of all "
              "352 archived pairs, by charge difference and visit.",
        chips=[("Paper, section 7", PAPER), ("Lean proof", ROW + "row_04/PairWindow.lean"), ("352 pairs", ROW + "row_04/PAIR_WINDOW.md"),
               ("Replay in the Collider", COLLIDER + "?mode=world&view=replays&study=paired-charge")],
        plain=[
            "Two neighbours hold different cards. At each visit they may swap. If every swap is noted, the cards are "
            "shuffled: after the first coin nobody without the note can say better than fifty-fifty who holds what, "
            "and later coins do not help.",
            "If nothing is noted, there are two ways to end with the cards in place: never swapped, and swapped and "
            "swapped back. In quantum theory these ways combine before the chance is taken. They reinforce at some "
            "visits and cancel at others, and the cards swing to and fro like a pendulum that nobody touches.",
            "The swing passes through fifty-fifty but cannot stay there: in the middle at one visit, it is near an "
            "end at the next. So the difference from the copied pair shows in every two visits, at visit ten as at "
            "visit ten billion. Because the two charges differ, the beat slips a little at every visit, and the "
            "partner can read off how many visits have passed.",
            "No reading follows a card between visits. A stable particle here is a pattern in the rhythm of the "
            "neighbours' records.",
        ],
        precise=[
            ("proved", "An unread pair never looks like a copied one. For charges q thirds apart, A finds its charge "
             "changed at visit n with chance p(n) = ½A(1 − cos nω). Among any three successive visits one differs "
             "from the copied pair, and for the charge differences of the law, one of any two differs by more than "
             "0.34.", [("Paper, section 7", PAPER)]),
            ("lean", "The recurrence, the invariant, the bound of 0.34, and the statement that no three successive "
             "visits agree for any strength and step of the swing.", [("PairWindow.lean", ROW + "row_04/PairWindow.lean")]),
            ("proved", "The partner dates the signal: the rates of successive visits are all different, so a rate "
             "reported without its visit fits exactly one visit.", [("Paper, section 7", PAPER)]),
            ("recorded", "352 closed pairs among 1,302,367 candidates on the level 202 cut: neighbouring singles with "
             "unlike charges, a zero seam between them and doubles all around. Their charges differ by ⅓, 1 and "
             "1⅓ in 146, 60 and 146 pairs.", [("The pairs", ROW + "row_04/PAIR_SITES.md")]),
            ("prepared", "Each rate rests on 2^48 simulated copies, and every simulated rate lies within 0.0000002 of "
             "the theorem. The rates at visits 1 and 2 predict visits 103 and 257 for every pair, with a largest "
             "error of 0.0000253. With one copy after visit 1 that prediction fails at visit 257 for every pair. "
             "The pair shown, homes 1,510,228,861 and 1,510,228,858, finds its charge changed in 76.67 percent of "
             "copies at visit 257, and in 49.97 percent after one copy.",
             [("Late visits", ROW + "row_04/PAIR_WINDOW.md"), ("Dating", ROW + "row_04/PAIR_AGE.md"),
              ("Copying plans", ROW + "row_04/PAIR_INTERRUPTIONS.md"), ("Rates as JSON", "data/pairs.json")]),
            ("supplied", "The free evolution after the pass is a declared part of the model. Its start, the fixed "
             "surroundings and the fresh copies for repeated trials are put in by hand.",
             [("Release in the specification", LAW + "SPEC.md#release-and-detection")]),
            ("see", "The pairs in the world that seven observers reconstruct.",
             [("Collider replay", COLLIDER + "?mode=world&view=replays&study=paired-charge")]),
        ],
        scope="At a single visit the gap can be small, as for charges ⅓ apart at visit 257; at visits 256 and 258 it "
              "exceeds 0.34.",
    ),
    dict(
        id="bodies", title="Larger bodies",
        lead="Nine cells trade their cards unread. Every reading comes out differently, and the averages keep one "
             "shape: a positive centre, two negative shells and a positive rim.",
        label="Nine cells in a row with cards that change at every reading. Arcs mark readings with two positive "
              "cards at each of three distances from the centre. Bars show the average charge of each cell, and "
              "dots the running average of the readings.",
        chips=[("Charge profile", ROW + "row_14/README.md"), ("Three distances", ROW + "row_13/projected_split.md"),
               ("Review", ROW + "row_14/REVIEW.md")],
        plain=[
            "Nine neighbouring homes of the level 202 sphere hold six cards of +⅓, two in each colour, and three "
            "weak cards. In the neutral body these are one card of 0 and two of −1; the other body holds two of 0 "
            "and one of −1 and has charge +1. The cards trade unread, and each flash is one reading of all nine on a "
            "fresh copy.",
            "No two readings need agree, and the averages hold steady at every count. An even mixture of the same "
            "cards would give zero at every cell of the neutral body, so the shape comes from the way the cards "
            "move together.",
            "If the body were two separate groups with whole charges, each at its own distances from the centre, "
            "some set of distances would hold exactly three positive cards. A reading with two positives at each "
            "of three distances has no such set. About one reading in twenty of the neutral body looks like that.",
        ],
        precise=[
            ("prepared", "The charge of the neutral nine by shell: centre +0.008564, then −0.239672 and −0.299705, "
             "then +0.149821 and a rim of +0.380992. The same at every count. Copying the sign of one seam into an "
             "unread register turns the centre to −0.085469.", [("Reading", ROW + "row_14/README.md"), ("Review", ROW + "row_14/REVIEW.md")]),
            ("prepared", "Two positives at each of three distances exclude every split into two groups with whole "
             "charges at separate distances, also an entangled one. The neutral body gives such a reading with "
             "chance 0.0506, the charged one with 0.0790.", [("Reading", ROW + "row_13/projected_split.md")]),
            ("prepared", "An electric reading of the neutral body of 0.810; any division of its six positives into "
             "independent fragments needs more than 0.820.", [("Reading", ROW + "row_13/fragment_floor.md")]),
            ("recorded", "The ten homes in the level 202 records and their contact ruler.", [("Registration", ROW + "baryons/GUIDE.md")]),
            ("supplied", "The start, the isolation of the row, the held tenth card and the detectors.", [("Reading", ROW + "row_14/README.md")]),
            ("test", "The state drawn here returns the published shell charges and both published rates exactly.",
             [("State as JSON", "data/nine.json"), ("Test", REPO + "tools/test_data.mjs")]),
        ],
        scope="Distances are counts of contacts along the row. Which particles the two bodies are is open.",
    ),
    dict(
        id="inside", title="From the surface to the inside", stage="tall",
        lead="On the screen there are only records. The patch around an observer is its history, read as a quantum "
             "field. From the same records the observer builds a ball of space around itself, and the pattern appears "
             "there, at a range and a bearing.",
        label="Thousands of homes, first where they are stored on the surface, then at the places that observer 0 "
              "reconstructs from its counts. The homes heard of by a given count form a ball that grows with the "
              "count. The beating pair of step 4 is marked.",
        chips=[("Lean: change of observer", HOLO + "receivers/InsideOut.lean"), ("Reading", HOLO + "receivers/README.md"),
               ("Hologram in the Collider", WORLD)],
        plain=[
            "News travels one contact per round. So the journal of an observer after k rounds holds exactly the "
            "cells within k contacts: a patch of the screen, and that patch is the observer's history. On a fine "
            "screen the history reads as a quantum field in two directions of space and one of time.",
            "Two readings of that field supply a third direction. Comparing counts with six other observers turns "
            "every home into one count and three coordinates. The homes heard of by a given count lie in a ball around "
            "the observer, one shell for each tick of its own clock, and the ball grows with the count. The pair of "
            "step 4 lies at count 9,154 for observer 0.",
            "Change the observer and every home shifts by one fixed amount. No cell sits at a place in space. "
            "Space is how observers read their records, and a particle is how a lasting pattern appears to them.",
        ],
        precise=[
            ("lean", "A journal after k rounds holds exactly the cells within k contacts.",
             [("ObserverReceiptShells.lean", RER + "Lean/Geometry/ObserverReceiptShells.lean")]),
            ("proved", "The history on a patch reads as a quantum field in two directions of space and one of time, and two "
             "readings of the patch reconstruct the field of a ball in three. The wave step of the screen field is "
             "declared.", [("Spacetime paper, section 4", SPACETIME),
                           ("SurfaceHistoryReconstruction.lean", RER + "Lean/ObserverPatchHolography/EinsteinBranch/SurfaceHistoryReconstruction.lean")]),
            ("lean", "One count and three coordinates per observer, and the exact change of observer.",
             [("InsideOut.lean", HOLO + "receivers/InsideOut.lean"), ("Executable paper", EXECUTABLE)]),
            ("recorded", "Seven observers share 152,773,440 homes. From one count and three coordinates all "
             "1,069,414,080 of their counts come back exactly.", [("Reading", HOLO + "receivers/README.md")]),
            ("recorded", "Seven journals with 1,594,628,602 entries are recovered from comparisons on the surface "
             "alone.", [("Reading", HOLO + "receivers/PREFIX.md")]),
            ("proved", "A ruler and a clock make the ball a static de Sitter patch. That they are the ruler and the "
             "clock of the observers' own instruments awaits a formal proof.", [("Spacetime paper", SPACETIME)]),
            ("open", "The coordinates become distances after one more comparison. The same records fit placements in "
             "which observer 0 and observer B are anywhere from 2 to 837 units apart.", [("Reading", HOLO + "receivers/README.md")]),
        ],
        scope="The homes drawn are a thin sample. They lie on a few sheets and do not fill the ball.",
    ),
]

KNOWN = [
    ("Charge", "Neighbours read −1, 0 and +⅓ from the seams around a pattern. The law declares the values."),
    ("Order of exchange", "Left unread, two unlike neighbours keep both orders, and their readings show it at every "
     "later visit."),
    ("Persistence", "The beat outlasts every wait. Proved, and read on continuations of 352 archived pairs."),
    ("Age", "The partner's rate names the number of visits since the pair was left alone."),
    ("Shape", "Nine cells keep one charge profile: positive centre, two negative shells, positive rim."),
    ("Place", "Observer 0 finds the beating pair of step 4 in its own ball, at count 9,154. A change of observer "
     "shifts every home by one fixed amount."),
]
OPEN = [
    ("Motion through space", "Counts are ranges in contacts. Missing: one independent ruler and one clock that "
     "separated observers share."),
    ("A start of its own", "The free evolution of the pairs and the nine is started, shielded and repeated by hand. "
     "Missing: a complete group of cells that enters it by the law's own process."),
    ("Spin", "Missing: a two-level record at fixed charge that an observer's own turns move, with a sign after one "
     "full turn and none after two."),
    ("Families", "Missing: a record that tells a second and a third copy apart at equal charges."),
    ("Light", "Missing: a signal that runs with no charge, has two transverse directions and is timed by separated "
     "receivers."),
    ("Names", "The charges are those of the electron, the neutrino and the down antiquark, and the match is one of "
     "charges only. A name needs spin, families and light first."),
]
OPEN_PRECISE = [
    ("proved", "What is shown, with the patterns and how their neighbours recognise each.", [("Paper, section 12", PAPER)]),
    ("open", "What the records do not identify: spin, families and light, each with the comparison that would "
     "decide it.", [("Paper, section 11", PAPER)]),
    ("open", "Every property that Observer Patch Holography needs, graded on this law, with its open link.",
     [("Scorecard", LAW + "SCORECARD.md")]),
    ("see", "Charge, colour and persistence tests per particle of the Standard Model.",
     [("Collider", COLLIDER + "standard-model.html")]),
]

# From a defect to a particle: one defect followed through the three levels of a test. 1 · Substrate: the law's own run.
# 2a · Observer measurements and effective fields: one observer's patch, its field and its bookkeeping. 2b · Shared
# reconstruction: the balls of two observers and the place where their records agree.
OBSERVERS = RER + "paper/observers_are_all_you_need.pdf"
FAQ = "https://floatingpragma.ai/faq/"
EVENTS = RER + "Lean/EventAlgebra/"
DEFECT_LEAD = ("One defect, followed from the screen into the space that observers share. On the screen it is a charge that "
               "repair cannot remove. In one observer's patch it is a source in a field, and what the observer can expect of "
               "it is a state. Where the records of two observers match, it sits at one place.")
LEVELS = [
    ("1 · Substrate", "what the screen keeps, run by the law itself"),
    ("2a · Observer measurements and effective fields", "what one observer reads, and what it can expect"),
    ("2b · Shared reconstruction", "where observers who compare their records find it"),
]
DEFECT_STEPS = [
    dict(
        id="excite", title="The screen keeps its defects", stage="tall", level="1 · Substrate",
        tags=[("test", "Run in your browser, checked against the law"), ("law", "Charges declared by the law")],
        lead="A sphere of 1,280 cells starts uniformly random and runs one pass of the law. Loads even out where they "
             "can. What no write can remove stays: the charges, the pairs 0 and −1 that a double breaks into, and singles "
             "that a coin moves whole.",
        label="A sphere of triangular cells coloured by the charge of each stock: blue +⅓, grey 0, orange −1, violet a "
              "double, dark an empty cell. Seams light up as contacts are served. Amber links join the two cells of a pair "
              "made from a double, small arrows mark singles moved by a coin. Point at a cell or tap it to read the notes "
              "on its three seams.",
        chips=[("Paper, sections 4 to 6", PAPER), ("Four complete spheres", LAW + "README.md#four-complete-spheres"),
               ("FAQ: What is a particle?", FAQ + "what-is-a-particle/")],
        plain=[
            "Every cell starts with a random stock: nothing, one card or two. Neighbours meet once each and even out what "
            "they can. A double beside an empty cell becomes two single cards, a blank one and one of −1. A single card "
            "beside an empty cell cannot be halved, so a coin decides which of the two keeps it.",
            "Every write keeps three totals: the charge, the colour number and the weak number. So no repair can turn a "
            "charged region into an empty one. What the pass leaves is a mosaic of charges, and no later repair removes "
            "them. These are the defects, and they are what the neighbours keep finding.",
            "Each write notes on its seam the charge that crossed. On this sphere the seams start blank, so the notes on a "
            "cell's three seams add up to the charge that crossed into it during the pass. Where the notes start balanced, "
            "as on the patch of step 3, the same sum reads the whole charge inside.",
        ],
        precise=[
            ("law", "Seven stocks with charges 0, +⅓ (three colours), 0, −1 and −1 for the double. The values, their unit "
             "and their sign are part of the law.", [("Specification", LAW + "SPEC.md#primary")]),
            ("proved", "What no repair can change: every write keeps the colour number, the weak number and the charge of "
             "its two ends, so a region whose totals differ from zero is never repaired into an empty one.",
             [("Paper, section 4", PAPER)]),
            ("proved", "Every write keeps, at each cell, the sum of its outward seam notes minus its charge. With blank seams "
             "at the start, the notes around any region add up to the charge that crossed into it; with balanced seams, "
             "to the charge inside.", [("Paper, section 4", PAPER)]),
            ("proved", "The only possible pair: a double and an empty cell become the charges 0 and −1. A single beside an "
             "empty cell moves whole, by a fair coin.", [("Paper, sections 5 and 6", PAPER)]),
            ("recorded", "One pass of the complete spheres of 1,280 and 5,120 cells makes 44 and 183 such pairs and leaves 26 "
             "and 100 full-and-empty contacts that met too early.", [("Four complete spheres", LAW + "README.md#four-complete-spheres")]),
            ("test", "From the recorded start this page reaches the recorded end in every cell of both spheres, with the "
             "same coins and seam notes as the Python law.", [("Port", REPO + "web/js/law.js"), ("Test", REPO + "tools/test_law.mjs")]),
            ("see", "The same pass on spheres up to level 202.", [("Collider", COLLIDER + "?mode=screen")]),
        ],
        scope="One pass serves every contact once. On a closed sphere the notes cannot start balanced: the notes of all "
              "seams add up to zero, and the charge of the sphere does not.",
    ),
    dict(
        id="patch", title="Each observer reads a field", stage="tall", level="2a · Observer measurements and effective fields",
        tags=[("proved", "Patch field proved, its wave step supplied"), ("lean", "Beat proved, machine-checked, tested on 352 pairs")],
        lead="The patch of screen around observer P holds its history, read as a field in two directions of space and one "
             "of time. The pair of step 4 is a source in it. What P can expect of the pair is a state, and a record updates it.",
        label="Left: observer P's patch as a disc that grows with P's own count above the cone of its history, Q's patch "
              "overlapping it, and the pair of step 4 as two cards inside a dashed ring whose notes add up to −1. Right: "
              "the state of the pair as a two by two table, chances on the diagonal and the coherence of the two orders off "
              "it, the rules of Born and Lüders, and the chance that A finds its charge changed, visit by visit.",
        chips=[("FAQ: Why do observers experience collapse?", FAQ + "why-do-observers-experience-wave-function-collapse/"),
               ("Spacetime paper, section 4", SPACETIME), ("Paper, section 7", PAPER)],
        plain=[
            "News travels one contact per round, so after k rounds P has heard of exactly the cells within k contacts. That "
            "patch is P's history. Read on a fine screen it is a field in two directions of space and one of time: the "
            "disc is space, and P's count runs up the cone.",
            "The pair of step 4 lies in the patches of P and of Q. Every card that crossed a seam left a note. With the notes "
            "balanced at the start, as in step 3, the notes on any ring around the pair add up to its charge, −1 or three "
            "whole thirds, however large the ring. That is Gauss's law, read on the patch.",
            "What P can expect of the pair is a piece of bookkeeping: a state that gives every question its chance. Left "
            "unread, the chance to find the −1 at A swings between both orders, as in a superposition. A copy of the order "
            "after the first visit, never read, stops the swing, and the copied pair differs from the unread one at every "
            "later visit. Reading the order writes a record, and the book updates by Lüders' rule. The cards do not jump. "
            "That is what an observer experiences as the collapse of the wave function.",
        ],
        precise=[
            ("lean", "A journal after k rounds holds exactly the cells within k contacts: the patch around an observer is "
             "its history.", [("ObserverReceiptShells.lean", RER + "Lean/Geometry/ObserverReceiptShells.lean"),
                              ("PatchObserver.lean", RER + "Lean/Geometry/PatchObserver.lean")]),
            ("proved", "With the wave step of the screen in its quiet state, the history on a patch reads as the free "
             "quantum field in two directions of space and one of time, every wave at one speed.", [("Spacetime paper, section 4", SPACETIME)]),
            ("supplied", "The wave step is declared by the model beside the law, and the repairs of the law do not contain "
             "it. It runs with all contacts enrolled.", [("Spacetime paper, section 4", SPACETIME)]),
            ("proved", "Gauss's law on the patch is a theorem of the write rule: with balanced notes at the start, the notes "
             "around any region add up to the charge inside, in whole thirds. The values of the charges are declared by "
             "the law.", [("Paper, section 4", PAPER), ("Specification", LAW + "SPEC.md#what-is-declared")]),
            ("lean", "Chances that add up are traces with one state, which is Born's rule, and after a sharp answer exactly "
             "one update leaves alone every state sure of it, ρ → ΠρΠ / tr(Πρ), which is Lüders' rule.",
             [("Observers paper", OBSERVERS), ("OperationalBornBridge.lean", EVENTS + "OperationalBornBridge.lean"),
              ("InstrumentSelectionByCertainStates.lean", EVENTS + "InstrumentSelectionByCertainStates.lean")]),
            ("proved", "An unread pair never looks like a copied one: A finds its charge changed at visit n with chance "
             "½A(1 − cos nω), and for the charges of the law one of any two successive visits differs from the copied "
             "pair by more than 0.34.", [("Paper, section 7", PAPER), ("PairWindow.lean", ROW + "row_04/PairWindow.lean")]),
            ("prepared", "Simulated continuations of the 352 recorded pairs follow the theorem: every simulated rate lies "
             "within 0.0000002 of it.", [("Late visits", ROW + "row_04/PAIR_WINDOW.md")]),
            ("proved", "Records hold no phase: a list of outcomes cannot keep the sign between the two orders. The seam keeps "
             "it until someone copies it.", [("Paper, section 5", PAPER)]),
            ("supplied", "The free evolution of the pair, its start and its shielding are put in by hand.",
             [("Release in the specification", LAW + "SPEC.md#release-and-detection")]),
            ("picture", "The disc and its cone are drawn flat and to no scale. P, Q and the pair sit where their records are "
             "stored on the screen, at the counts of the level 202 records. The ring reads its notes as balanced at the "
             "start. A reading taken on this page is drawn with the chances of the theorem.", [("Reading", HOLO + "receivers/README.md")]),
        ],
        scope="P is observer 0 of the level 202 records and Q is observer B of step 6. The pair enters P's patch at P's count "
              "9,154 and Q's at Q's count 6,936. Each count belongs to its own observer.",
    ),
    dict(
        id="bulk", title="The particle takes a place", stage="tall", level="2b · Shared reconstruction",
        tags=[("lean", "Ball and change of observer machine-checked"), ("recorded", "Recorded: the place of the pair")],
        lead="From the same records each observer builds a ball of space that grows out of its own frame, one shell per "
             "tick of its own count. Where the records of P and Q match, the pair stops being a spread and sits at one place "
             "they share.",
        label="Two families of nested balls, teal around observer P and violet around observer Q, each growing with its own "
              "count, and the sample homes each has heard of. While one observer holds a record of the pair, the ball at "
              "that count is lit as the region it allows. Once both hold one, the pair is a single point.",
        chips=[("Lean: InsideOut", HOLO + "receivers/InsideOut.lean"), ("Spacetime paper, section 4", SPACETIME),
               ("FAQ: What is the holographic principle?", FAQ + "what-is-the-holographic-principle/")],
        plain=[
            "P hears of a home at some count of its own. Comparing counts with other observers turns every home into one "
            "count and three coordinates, and the coordinates that occur up to a count fill a ball around P. So P sits at "
            "the centre of nested balls that grow as its count goes on, and so does Q, on Q's own count.",
            "A change of observer shifts every home by one fixed amount, so P and Q describe one reconstruction from two "
            "centres. Their balls overlap where both have heard of the same homes.",
            "P's own count of the pair says when the news reached P, and nothing about the direction: with that count "
            "alone the pair could be anywhere in P's ball at count 9,154. Once P and Q both hold records of it, and the records match, the "
            "reconstruction they share puts it at one place. Nothing moved into place. The records agreed.",
        ],
        precise=[
            ("lean", "An inside-out ball for every observer: from one count and three coordinates the observer recovers "
             "every code, the coordinates that occur up to count T are those with ρ(v) ≤ T, nested convex balls around "
             "the observer, and a change of observer shifts them by one fixed vector.",
             [("InsideOut.lean", HOLO + "receivers/InsideOut.lean"), ("Spacetime paper, section 4", SPACETIME)]),
            ("recorded", "Seven observers share 152,773,440 homes, and from one count and three coordinates all "
             "1,069,414,080 of their counts come back exactly. They agree on the position of the pair, which is unique "
             "among their common entries: count 9,154 for observer 0 and 6,936 for observer B.",
             [("Reading", HOLO + "receivers/README.md"), ("Paper, section 7", PAPER)]),
            ("proved", "Two readings of the patch field supply a third direction: stepped inward they give the free field "
             "in three directions of space, every wave at one speed, and the readings near the observer hold the field of the whole ball.",
             [("Spacetime paper, section 4", SPACETIME)]),
            ("open", "The coordinates become distances after one more comparison. The same records fit placements in which "
             "observers 0 and B are anywhere from 2 to 837 units apart.", [("Reading", HOLO + "receivers/README.md")]),
            ("picture", "The chart has no ruler, so the picture draws the three coordinates in the symmetric frame of the "
             "four counts, where each ball is a regular solid with twelve faces. The glow around the pair before the "
             "records match marks the region, and the homes drawn are a thin sample that lies on a few sheets.",
             [("Data of the picture", "data/inside.json")]),
            ("see", "The ball that seven observers reconstruct from the level 202 records.", [("Hologram in the Collider", WORLD)]),
        ],
        scope="The two counts belong to two clocks. The picture lets P's count run first and Q's after it, and shows no time "
              "that both share.",
    ),
]

# Earlier addresses of this site, sent to the matching step.
ROUTES = {
    "journey": "rule", "universe": "rule", "carrier": "rule", "observer": "rule", "zoom": "rule", "screen": "rule",
    "lab": "rule", "help": "rule", "defects": "leftover", "lattice": "leftover", "classes": "charge",
    "decoder": "charge", "particles": "charge", "readout": "beat", "nowave": "beat", "detector": "beat",
    "field": "beat", "space": "inside", "cosmos": "live", "map": "inside", "data": "open", "matches": "open",
    "results": "open", "masses": "open", "openwave": "open", "constructions": "open", "equations": "open",
    "cosmology": "open", "excitations": "excitations", "leptons": "open", "hadrons": "open", "spectrum": "open", "story": "rule", "findings": "open",
}

e = html.escape


# Where particles live: the chain from the screen to gravity, one picture per link, each with its standing.
LIVE_LEAD = ("A particle lives in the records of observers, and those records hold a whole world. The patch of screen "
             "around an observer is its history, read as a quantum field. From the same records the observer builds a "
             "ball of space that grows out of its own frame. The balls of all observers fit into one de Sitter "
             "spacetime, and because a ball holds no more than its surface can store, gravity follows.")
CHAIN = [
    ("The screen", "Native observers, echosahedra, run one repair rule on a sphere that starts uniformly random. "
     "What repair cannot remove lasts: the particles of steps 1 to 5.", [("lean", "Machine-checked: one history")]),
    ("A patch is a history", "After k rounds the journal of P holds exactly the cells within k contacts. That patch "
     "is P's history, and it reads as a quantum field in two directions of space and one of time.",
     [("lean", "Machine-checked: the journal"), ("proved", "Proved: the patch field")]),
    ("A ball grows out of P", "Two readings of the patch field supply a third direction. The reports that first reach "
     "P at tick k of its own clock form shell k. Range is a round trip on that clock, bearing the direction of arrival.",
     [("proved", "Proved: the ball"), ("recorded", "Recorded: seven observers")]),
    ("The screen is the horizon", "P's ball ends at the screen, which a ruler and a clock read as its horizon: the "
     "static patch of de Sitter space, with Λ = 12π/A for the area A of the screen. Q keeps its own clock, and P and Q "
     "agree where their records compare.", [("proved", "Proved given a ruler and a clock"), ("open", "Open: the instruments' own")]),
    ("The surface limits the inside", "Everything inside a ball is recorded on its boundary, and a full boundary holds "
     "no more. Entropy that enters at fixed volume costs area: the same volume ends up wrapped in less area, which is "
     "curved space.", [("proved", "Proved: area pays"), ("prepared", "Prepared: the contraction")]),
    ("Gravity", "Read on small balls by observers in ten states of motion through one event, that balance gives "
     "Einstein's equation, by theorem.", [("proved", "Proved in ten frames"), ("open", "Open: free rulers and clocks")]),
]
LIVE_PRECISE = [
    ("lean", "Every order of service gives the same journals, on every finite sphere.", [("Consensus.lean", LAW + "Consensus.lean")]),
    ("lean", "A journal after k rounds holds exactly the cells within k contacts, so the history of an observer is "
     "written on the patch around it, and the edge of the patch moves one contact per round.",
     [("ObserverReceiptShells.lean", RER + "Lean/Geometry/ObserverReceiptShells.lean"), ("PatchObserver.lean", RER + "Lean/Geometry/PatchObserver.lean")]),
    ("proved", "On a fine screen the history on a patch reads as a quantum field in two directions of space and one of "
     "time, and two readings of the patch reconstruct the field of a ball in three. The wave step of the screen field "
     "is declared.", [("Spacetime paper, section 4", SPACETIME)]),
    ("recorded", "Seven observers of the level 202 records recover their journals, 1,594,628,602 entries, from "
     "comparisons on the surface alone. One count and three coordinates per observer return all 1,069,414,080 counts "
     "under an exact change of observer, and the positions at each count form nested balls.",
     [("Reading", HOLO + "receivers/README.md"), ("Holographic reconstruction", HOLO + "README.md")]),
    ("proved", "Given a ruler and a clock, a ball that grows until it meets the screen is the static patch of de Sitter "
     "space, and its horizon is the screen, so Λ = 12π/A for the area A of the screen.", [("Spacetime paper, section 5", SPACETIME)]),
    ("open", "That the ruler and the clock are those that the observers' own instruments give awaits a formal proof.",
     [("Spacetime paper, section 5", SPACETIME)]),
    ("proved", "A ball and its boundary share one finite stock of records. When every joint record is in use, an "
     "entropy gain inside at fixed volume costs boundary area. Read by observers in ten states of motion through one "
     "event, this is Einstein's equation with G = 1/(4η), where η is the entropy per unit of area.",
     [("Spacetime paper, sections 7 and 8", SPACETIME), ("QuantitativeSmallBall.lean", RER + "Lean/ObserverPatchHolography/EinsteinBranch/QuantitativeSmallBall.lean")]),
    ("prepared", "On the level 202 records a calibrated reader finds entropy and area exactly balanced, and at fixed "
     "volume the area contracts as forecast, −0.0975 against −0.0968.", [("Spacetime paper, section 9", SPACETIME)]),
    ("open", "The same reading with free rulers and clocks, in ten frames.", [("Open premises", RER + "docs/BASIS.md")]),
    ("see", "The ball that seven observers reconstruct from the level 202 records.", [("Hologram in the Collider", WORLD)]),
]

# The figure of the theory's front page, copied into web/img at web size.
SCHEMATIC_ALT = ("Observer Patch Holography schematic. Left: the holographic screen, a sphere of area A with one native "
                 "observer in every icosahedral cell, the echosahedron, which reads, records and acts. The patch of screen "
                 "around observer P is P's history, which P describes as its own quantum field in two dimensions of space "
                 "and one of time; observer Q has its own patch and field, and where the patches overlap the observers "
                 "agree on shared records. Right: the inside-out ball that P reconstructs as its own clock ticks. Shell k "
                 "holds the reports that first reached P at tick k; P measures ranges by round trips timed on its clock "
                 "and bearings by the direction of arrival. The edge of the ball is the horizon, which is the screen: the "
                 "de Sitter static patch, with Λ = 12π/A. All that the ball holds must fit on the area of its horizon, so "
                 "where entropy goes in at fixed volume the boundary pays in area and volumes contract: gravity. Q keeps "
                 "its own clock, and P and Q agree where they can compare records.")
SCHEMATIC_CAPTION = ("The whole chain in one figure. On the left, native observers on the screen; the patch around "
                     "observer P is its history, which P describes as its own quantum field, and where the patches of P "
                     "and Q overlap they agree on shared records. On the right, the ball that P reconstructs as its own "
                     "clock ticks, with the screen as its horizon. All that the ball holds must fit on that surface, so "
                     "where entropy goes in at fixed volume, volumes contract: gravity.")

# The five parts of the story, in the order of the theory's front page.
FIVE = [
    ("The machine", "Layer 1 computes the laws. Native observers, icosahedral cells with twelve ports, run the reciprocal "
     "seam law on a sphere that starts uniformly random. The laws of physics are what their repairs leave, and the "
     "particles are what repair cannot remove."),
    ("A patch is a history", "The patch of screen around each observer holds its history, read as a quantum field in two "
     "directions of space and one of time, with Born's rule. All observers share one order of events, and facts are "
     "what they agree on."),
    ("One spacetime with gravity", "Each observer reads its patch as a ball of space that grows out of its own frame. "
     "The balls fit into one de Sitter spacetime with the screen as horizon, and the area limit of every surface "
     "gives gravity."),
    ("Layer 2 grows in that world", "Stars, planets, life and people build up as composite observers, patches of very "
     "many cells that act as one. Natural selection works from the ground up."),
    ("The Universe reads itself into existence", "The basic equation is T(U) = U: observers recover the rule behind "
     "their records and build the machine that computes the same history, themselves included. Every consistent "
     "solution is a valid universe. The hypothesis is that ours is the sphere split 202 times; Observer Patch "
     "Holography shows that the world emerging there would be indistinguishable, to its observers, from ours."),
]

# Established work the ideas build on. Every link was checked against its arXiv record.
ORIGINS = [
    ("The holographic principle",
     [("'t Hooft 1993", "https://arxiv.org/abs/gr-qc/9310026"), ("Susskind 1995", "https://arxiv.org/abs/hep-th/9409089")],
     "What happens in a region can be described by data on its boundary, about one bit per Planck area.",
     "Here the boundary is the screen of cells, and each observer reads its own ball of space from the records stored "
     "there.", "inside"),
    ("Anyons and topological defects as particles",
     [("Kitaev 2003", "https://arxiv.org/abs/quant-ph/9707021"), ("Levin and Wen 2005", "https://arxiv.org/abs/cond-mat/0404617")],
     "In a two-dimensional system, excitations that no local operation can remove behave as particles, and "
     "string-net condensation gives whole families of them.",
     "Here the lasting patterns are what one fixed repair law cannot remove from a screen that starts at random.",
     "leftover"),
    ("Braided preons",
     [("Bilson-Thompson 2005", "https://arxiv.org/abs/hep-ph/0503213")],
     "Quarks and leptons drawn as braids of three ribbons, with charges in thirds carried by twists.",
     "Here a charge in thirds is a note that neighbours read on the seams around a pattern, and a larger body is a "
     "group of cells whose readings keep one shape.", "bodies"),
    ("Emergent gauge fields",
     [("Wen 2002", "https://arxiv.org/abs/hep-th/0109120")],
     "Light can arise from the collective motion of a lattice model that contains no gauge field to begin with.",
     "Here every write keeps a Gauss law on the seams, so neighbours read the charge inside any ring. Light is open "
     "on this law.", "charge"),
    ("The horizon of de Sitter space",
     [("Gibbons and Hawking 1977", "https://doi.org/10.1103/PhysRevD.15.2738")],
     "An observer in de Sitter space has a horizon with an area, an entropy and a temperature.",
     "Here the horizon of every observer is the screen, so the cosmological constant follows from its area.", "live"),
    ("Einstein's equation from entropy and area",
     [("Jacobson 1995", "https://arxiv.org/abs/gr-qc/9504004")],
     "Einstein's equation follows from a balance of entropy and area at every small horizon.",
     "Here the balance holds because the records of every ball have to fit on its boundary.", "live"),
]


def link(text, href, cls=""):
    outside = href.startswith("http")
    c = f' class="{cls}"' if cls else ""
    return f'<a{c} href="{e(href)}"' + (' target="_blank" rel="noopener"' if outside else "") + f">{e(text)}</a>"


def facts(rows):
    out = ['<ul class="facts">']
    for kind, text, links in rows:
        out.append(f'<li><span class="kind k-{kind}">{KINDS[kind]}</span><p>{e(text)}</p>'
                   f'<p class="links">{" ".join(link(*x) for x in links)}</p></li>')
    out.append("</ul>")
    return "\n".join(out)


def dialog(step_id, title, plain, precise, scope=None):
    words = "\n".join(f"<p>{e(p)}</p>" for p in plain)
    tail = f"<h3>Scope</h3><p>{e(scope)}</p>" if scope else ""
    return f"""
<dialog id="{step_id}-why" aria-labelledby="{step_id}-why-h">
  <div class="body">
  <form method="dialog"><button class="close" aria-label="Close">×</button></form>
  <h2 id="{step_id}-why-h">{e(title)}</h2>
  <h3>In plain words</h3>
  {words}
  <h3>Precisely, and where it is shown</h3>
  {facts(precise)}
  {tail}
  <p class="legend">{e(LEGEND)}</p>
  </div>
</dialog>"""


def more(step_id, chips):
    return (f'<div class="more"><button type="button" class="q" data-open="{step_id}-why" '
            f'aria-label="Explanation and sources" title="Explanation and sources">?</button>'
            + "".join(link(t, h, "chip") for t, h in chips) + "</div>")


CONTROLS = {
    "rule": """
    <ul class="rules" aria-label="The rule">
      <li data-rule="0"><svg viewBox="0 0 92 26" aria-hidden="true"><use href="#pair-11"/><use href="#arrow" x="40"/><use href="#pair-11" x="56"/></svg><span>Equal: both stay.</span><b>0</b></li>
      <li data-rule="2"><svg viewBox="0 0 92 26" aria-hidden="true"><use href="#pair-20"/><use href="#arrow" x="40"/><use href="#pair-11" x="56"/></svg><span>Full beside empty: one each.</span><b>0</b></li>
      <li data-rule="1"><svg viewBox="0 0 92 26" aria-hidden="true"><use href="#pair-10"/><use href="#arrow" x="40"/><use href="#pair-coin" x="56"/></svg><span>One apart: a fair coin decides.</span><b>0</b></li>
    </ul>
    <p class="status" id="rule-status" aria-live="polite"></p>
    <div class="actions"><button type="button" class="btn" id="rule-again">Run again</button><button type="button" class="btn" id="rule-random">Random start</button></div>""",
    "leftover": """
    <p class="status" id="leftover-status" aria-live="off"></p>
    <div class="actions"><button type="button" class="btn" id="leftover-many">Run 1,000 times</button></div>""",
    "charge": """
    <div class="equation">
      <div><span>Notes on the ring</span><b id="ring-rim">0</b></div><i aria-hidden="true">=</i><div><span>Charge inside</span><b id="ring-in">0</b></div>
    </div>""",
    "beat": """
    <div class="seg" role="group" aria-label="What happens to the order">
      <button type="button" data-arm="free" aria-pressed="true">Left unread</button>
      <button type="button" data-arm="copy" aria-pressed="false">Order copied once</button>
    </div>
    <p class="status" id="beat-status" aria-live="off"></p>
    <div class="actions"><button type="button" class="btn" id="beat-start">From visit 0</button><button type="button" class="btn" id="beat-257">Visit 257</button><button type="button" class="btn" id="beat-far">Ten billion visits on</button></div>""",
    "bodies": """
    <div class="seg" role="group" aria-label="Which body">
      <button type="button" data-body="N" aria-pressed="true">Neutral</button>
      <button type="button" data-body="P" aria-pressed="false">Charge +1</button>
    </div>
    <p class="status" id="bodies-status" aria-live="off"></p>
    <div class="actions"><button type="button" class="btn" id="bodies-many">Take 1,000 readings</button></div>""",
    "excite": """
    <div class="seg" role="group" aria-label="Size of the sphere">
      <button type="button" data-level="3" aria-pressed="true">1,280 cells</button>
      <button type="button" data-level="4" aria-pressed="false">5,120 cells</button>
    </div>
    <ul class="keys" aria-label="What the pass leaves, with an example of each">
      <li><button type="button" data-key="births"><i class="sw link" aria-hidden="true"></i><span>A double evens out into 0 and −1</span><b>0</b></button></li>
      <li><button type="button" data-key="moves"><i class="sw arrow" aria-hidden="true">›</i><span>A single moves whole, by a coin</span><b>0</b></button></li>
      <li><button type="button" data-key="left"><i class="sw dots" aria-hidden="true"></i><span>Full beside empty, met too early</span><b>0</b></button></li>
    </ul>
    <p class="swatches" aria-label="Charge of each cell"><span><i style="--c:#338ced"></i>+⅓</span><span><i style="--c:#8b95a7"></i>0</span><span><i style="--c:#e76624"></i>−1</span><span><i style="--c:#9887ef"></i>double −1</span><span><i style="--c:#0e1626"></i>empty</span></p>
    <div class="equation">
      <div><span>Notes on its seams</span><b id="excite-notes">·</b></div><i aria-hidden="true">=</i><div><span>Change of its charge</span><b id="excite-cross">·</b></div>
    </div>
    <p class="status" id="excite-cell" aria-live="polite"></p>
    <p class="status" id="excite-totals" aria-live="off"></p>
    <p class="status" id="excite-status" aria-live="polite"></p>
    <div class="actions"><button type="button" class="btn" id="excite-again">Run again</button><button type="button" class="btn" id="excite-random">Random start</button></div>""",
    "patch": """
    <div class="seg" role="group" aria-label="What happens to the order of the pair">
      <button type="button" data-mode="free" aria-pressed="true">Left unread</button>
      <button type="button" data-mode="copy" aria-pressed="false">Order copied after visit 1</button>
    </div>
    <p class="status" id="patch-status" aria-live="off"></p>
    <div class="actions"><button type="button" class="btn" id="patch-read">Read the order</button><button type="button" class="btn" id="patch-start">From visit 0</button></div>""",
    "bulk": """
    <label class="slide"><span>P's count</span><input type="range" id="bulk-p" min="0" max="13952" value="0" aria-label="Count of observer P"><span>13,952</span></label>
    <label class="slide"><span>Q's count</span><input type="range" id="bulk-q" min="0" max="10238" value="0" aria-label="Count of observer Q"><span>10,238</span></label>
    <div class="actions">
      <div class="seg" role="group" aria-label="Whose view">
        <button type="button" data-from="P" aria-pressed="true">Seen from P</button>
        <button type="button" data-from="Q" aria-pressed="false">Seen from Q</button>
      </div>
      <button type="button" class="btn" id="bulk-grow">Grow P's ball, then Q's</button>
    </div>
    <p class="status" id="bulk-status" aria-live="off"></p>""",
    "inside": """
    <label class="slide"><span>Surface</span><input type="range" id="inside-morph" min="0" max="100" value="0" aria-label="From the surface to the inside"><span>Inside</span></label>
    <label class="slide"><span>Count 0</span><input type="range" id="inside-count" min="0" max="13952" value="13952" aria-label="Count of observer 0"><span>all</span></label>
    <div class="actions">
      <div class="seg" role="group" aria-label="Whose view">
        <button type="button" data-view="0" aria-pressed="true">Observer 0</button>
        <button type="button" data-view="4" aria-pressed="false">Observer B</button>
      </div>
      <button type="button" class="btn" id="inside-grow">Grow the ball</button>
    </div>
    <p class="status" id="inside-status" aria-live="off"></p>""",
}


def section(n, step):
    h = step.get("h", 2)
    kicker = e(step["kicker"]) if "kicker" in step else f'Step {n} <span>of 7</span>'
    tab = ' tabindex="0"' if step["id"] == "charge" else ""
    kind = step.get("stage", "")
    canvases = (f'<canvas role="img" aria-label="{e(step["label"])}"></canvas><canvas role="img" '
                f'aria-label="The simulated rates of the 352 archived pairs. Hover a dot for its values."></canvas>'
                if kind == "two" else f'<canvas role="img"{tab} aria-label="{e(step["label"])}"></canvas>')
    return f"""
<section class="step" id="{step['id']}" aria-labelledby="{step['id']}-h">
  <div class="head">
    <p class="kicker">{kicker}</p>
    <h{h} id="{step['id']}-h">{e(step['title'])}</h{h}>
    <p class="lead">{e(step['lead'])}</p>
  </div>
  <div class="stage {kind}">{canvases}<div class="tip" hidden></div></div>
  <div class="ctrl">{CONTROLS[step['id']]}
    {more(step['id'], step['chips'])}
  </div>
</section>"""


def defects():
    """From a defect to a particle: an opening with the three levels, then one step per level."""
    levels = "".join(f"<li><b>{e(a)}</b><span>{e(b)}</span></li>" for a, b in LEVELS)
    out = [f"""
<section class="part" id="excitations" aria-labelledby="excitations-h">
  <div class="head">
    <p class="kicker">From a defect to a particle</p>
    <h2 id="excitations-h">How a defect shows up as a particle</h2>
    <p class="lead">{e(DEFECT_LEAD)}</p>
    <ol class="levels">{levels}</ol>
  </div>
</section>"""]
    for k, step in enumerate(DEFECT_STEPS):
        tags = "".join(f'<span class="kind k-{kind}">{e(t)}</span>' for kind, t in step["tags"])
        out.append(f"""
<section class="step" id="{step['id']}" aria-labelledby="{step['id']}-h">
  <div class="head">
    <p class="kicker">From a defect to a particle <span>· {k + 1} of 3</span></p>
    <h2 id="{step['id']}-h">{e(step['title'])}</h2>
    <p class="lead">{e(step['lead'])}</p>
    <p class="level"><span class="lv">{e(step['level'])}</span>{tags}</p>
  </div>
  <div class="stage {step.get('stage', '')}"><canvas role="img"{' tabindex="0"' if step['id'] == 'excite' else ''} aria-label="{e(step['label'])}"></canvas><div class="tip" hidden></div></div>
  <div class="ctrl">{CONTROLS[step['id']]}
    {more(step['id'], step['chips'])}
  </div>
</section>""")
    return "".join(out)


def ledger():
    def rows(items):
        return "\n".join(f"<li><div><b>{e(a)}</b><p>{e(b)}</p></div></li>" for a, b in items)
    return f"""
<section class="step last" id="open" aria-labelledby="open-h">
  <div class="head">
    <p class="kicker">Step 7 <span>of 7</span></p>
    <h2 id="open-h">What is known, what is open</h2>
    <p class="lead">What observers of this law read from their records, and which comparisons are missing.</p>
    {more('open', [("Paper, section 11", PAPER), ("Scorecard", LAW + "SCORECARD.md")])}
  </div>
  <div class="ledger">
    <section class="read" aria-label="Read from the records"><h3>Read from the records</h3><ul>{rows(KNOWN)}</ul></section>
    <section class="open" aria-label="Open"><h3>Open</h3><ul>{rows(OPEN)}</ul></section>
  </div>
</section>"""


def live():
    def item(n, title, words, tags, picture):
        kinds = "".join(f'<span class="kind k-{k}">{e(t)}</span>' for k, t in tags)
        return (f'<li><figure>{picture()}<figcaption><h3><span>{n}</span>{e(title)}</h3><p>{e(words)}</p>'
                f'<p class="tags">{kinds}</p></figcaption></figure></li>')
    items = "".join(item(i + 1, *c, PICTURES[i]) for i, c in enumerate(CHAIN))
    return f"""
<section class="live" id="live" aria-labelledby="live-h">
  <div class="head">
    <p class="kicker">From the screen to gravity</p>
    <h2 id="live-h">Where particles live</h2>
    <p class="lead">{e(LIVE_LEAD)}</p>
  </div>
  <figure class="schematic">
    <a href="img/oph-schematic.webp" target="_blank" rel="noopener" aria-label="Open the figure at full size">
      <picture><source srcset="img/oph-schematic.webp" type="image/webp"><img src="img/oph-schematic.jpg" width="2100" height="1207" loading="lazy" decoding="async" alt="{e(SCHEMATIC_ALT)}"></picture>
    </a>
    <figcaption>{e(SCHEMATIC_CAPTION)} {link("The figure on the theory's front page", STORY.replace("#the-story", ""))}</figcaption>
  </figure>
  <h3 class="chain-h">Link by link</h3>
  <ol class="chain">{items}</ol>
  <p class="after">The lasting patterns of steps 1 to 5 are what observers find in that ball, at a range and a bearing.
  Every tick belongs to one observer's clock, and two observers agree where their records compare.</p>
  {more('live', [("Spacetime paper", SPACETIME), ("Holographic reconstruction", HOLO + "README.md"), ("Hologram in the Collider", WORLD)])}
</section>"""


def story():
    items = "".join(f'<li><h3><span>{i + 1}</span>{e(t)}</h3><p>{e(w)}</p></li>' for i, (t, w) in enumerate(FIVE))
    return f"""
<section class="story" id="story" aria-labelledby="story-h">
  <h2 id="story-h">Observer Patch Holography in five parts</h2>
  <p class="lead">The particles on this page belong to the first part. The whole story, with every theorem and run
  behind it and the places where the comparison with measurements is weaker, is on the front page of the theory.</p>
  <ol>{items}</ol>
  <div class="more">{link("The whole story", STORY, "chip")}{link("Flagship paper", FLAGSHIP, "chip")}{link("Book", BOOK, "chip")}</div>
</section>"""


def origins():
    def item(title, cites, said, here, step):
        refs = " · ".join(link(a, href) for a, href in cites)
        go = "See the picture" if step == "live" else "See the step"
        return (f'<li><h3>{e(title)}</h3><p class="cite">{refs}</p><p>{e(said)}</p>'
                f'<p class="here">{e(here)} <a href="#{step}">{go}</a></p></li>')
    return f"""
<section class="origins" id="origins" aria-labelledby="origins-h">
  <h2 id="origins-h">Where these ideas come from</h2>
  <p class="lead">Observer Patch Holography (OPH) builds on established work. What it adds: the particles are stable defects of one fixed repair
  law on the observers' screen, and everything known about them is a reading that observers take from their records.</p>
  <ul>{"".join(item(*o) for o in ORIGINS)}</ul>
</section>"""


def structured():
    org = {"@type": "Organization", "@id": "https://floatingpragma.ai/#org", "name": "Pragma Research",
           "url": "https://floatingpragma.ai/", "email": "info@floatingpragma.ai",
           "logo": "https://floatingpragma.ai/apple-touch-icon.png"}
    oph = {"@type": "CreativeWork", "@id": "https://floatingpragma.ai/oph/#oph", "name": "Observer Patch Holography",
           "alternateName": ["OPH", "Observer-Patch Holography"], "url": "https://floatingpragma.ai/oph/",
           "creator": {"@id": "https://floatingpragma.ai/#org"},
           "sameAs": ["https://github.com/FloatingPragma/observer-patch-holography", "https://philpapers.org/rec/MUEFOC"]}
    page = {"@type": ["WebPage", "LearningResource"], "@id": SITE + "#page", "url": SITE, "name": TITLE,
            "description": DESCRIPTION, "inLanguage": "en", "isAccessibleForFree": True,
            "learningResourceType": "Interactive explainer", "image": SITE + "og.jpg",
            "about": {"@id": "https://floatingpragma.ai/oph/#oph"}, "publisher": {"@id": "https://floatingpragma.ai/#org"},
            "isBasedOn": [PAPER, GAUGE, FLAGSHIP, SPACETIME, OBSERVERS, LAW + "SPEC.md"],
            "hasPart": [{"@type": "WebPageElement", "name": s["title"], "url": SITE + "#" + s["id"]} for s in STEPS]
            + [{"@type": "WebPageElement", "name": "From a defect to a particle", "url": SITE + "#excitations"}]
            + [{"@type": "WebPageElement", "name": s["title"], "url": SITE + "#" + s["id"]} for s in DEFECT_STEPS]
            + [{"@type": "WebPageElement", "name": "Where particles live", "url": SITE + "#live"},
               {"@type": "WebPageElement", "name": "What is known, what is open", "url": SITE + "#open"}],
            "citation": [{"@type": "ScholarlyArticle", "name": f"{t}: {a}", "url": u} for t, cites, *_ in ORIGINS for a, u in cites],
            "sameAs": ["https://github.com/muellerberndt/oph-particles-model"]}
    return json.dumps({"@context": "https://schema.org", "@graph": [page, org, oph]}, ensure_ascii=False)


SYMBOLS = """<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <symbol id="caret" viewBox="0 0 15 14"><path d="M6 0h3v2H6z M5 2h5v2H5z M4 4h3v2H4z M8 4h3v2H8z M3 6h3v2H3z M9 6h3v2H9z M2 8h3v2H2z M10 8h3v2h-3z M1 10h3v2H1z M11 10h3v2h-3z M0 12h3v2H0z M12 12h3v2h-3z"/></symbol>
  <g id="tri-l"><path d="M2 13 L17 3 L17 23 Z"/></g><g id="tri-r"><path d="M34 13 L19 3 L19 23 Z"/></g>
  <g id="pair-11"><use href="#tri-l" class="s1"/><use href="#tri-r" class="s1"/></g>
  <g id="pair-20"><use href="#tri-l" class="s2"/><use href="#tri-r" class="s0"/></g>
  <g id="pair-10"><use href="#tri-l" class="s1"/><use href="#tri-r" class="s0"/></g>
  <g id="pair-coin"><use href="#tri-l" class="sc"/><use href="#tri-r" class="sc"/><circle cx="18" cy="13" r="4.2" class="coin"/></g>
  <g id="arrow"><path d="M2 13 H12 M8.5 9.5 L12 13 L8.5 16.5" class="ar"/></g>
</defs></svg>"""


def page():
    rail = "".join(f'<a href="#{s["id"]}" data-step="{s["id"]}"><span>{e(s["title"])}</span></a>' for s in STEPS)
    rail += "".join(f'<a href="#{s["id"]}" data-step="{s["id"]}"><span>{e(s["title"])}</span></a>' for s in DEFECT_STEPS)
    rail += '<a href="#live" data-step="live"><span>Where particles live</span></a>'
    rail += '<a href="#open" data-step="open"><span>Known and open</span></a>'
    dialogs = "".join(dialog(s["id"], s["title"], s["plain"], s["precise"], s.get("scope")) for s in STEPS + DEFECT_STEPS)
    dialogs += dialog("live", "Where particles live", [
        "An observer on the screen is like someone at a pond who sees only the ripples. The patch around it holds "
        "everything it has heard, and read in the right way it shows a ball of space around the observer.",
        "Then count. Everything the ball contains is described by records on its boundary, and a boundary of given "
        "area holds so many records and no more. Let the inside gain entropy while its volume stays the same: the "
        "boundary has to describe more with the same stock, and the same volume ends up wrapped in less area. Less "
        "area around the same volume is curved space, and that is gravity.",
        "The field on the patch and the geometry of the ball are two readings of the same records, so quantum fields "
        "and gravity fit together here by construction. A particle is a lasting pattern of the screen, and in the ball "
        "it appears at a range and a bearing.",
    ], LIVE_PRECISE, "Every picture is drawn for named observers, each on its own clock. No picture shows a time that "
       "belongs to nobody or a container that holds the observers.")
    dialogs += dialog("open", "What is known, what is open", [
        "On the left stands what a theorem proves and a reading of the law's records shows. On the right stands what "
        "the records do not decide, with the comparison that would decide it.",
        "Everything on this page is read from records of cells that run one fixed rule. Where the records decide "
        "nothing, the page names the comparison that would decide it.",
    ], OPEN_PRECISE, "In the archived run every contact is served once. The free evolution of the pairs and of the "
       "nine is started, shielded and repeated by hand. A complete group of cells has to enter it by the law's own "
       "process for these patterns to be excitations of the running model.")
    sections = "".join(section(i + 1, s) for i, s in enumerate(STEPS)) + defects()
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(TITLE)}</title>
<link rel="canonical" href="{SITE}">
<meta name="description" content="{e(DESCRIPTION)}">
<meta name="theme-color" content="#070b12">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Pragma Research">
<meta property="og:title" content="How particles work">
<meta property="og:description" content="{e(DESCRIPTION)}">
<meta property="og:url" content="{SITE}">
<meta property="og:image" content="{SITE}og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A sphere of cells that compare notes with their neighbours, and two charges that keep a beat">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="How particles work">
<meta name="twitter:description" content="{e(DESCRIPTION)}">
<meta name="twitter:image" content="{SITE}og.jpg">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="style.css">
<link rel="modulepreload" href="js/main.js">
<link rel="modulepreload" href="js/kit.js">
<link rel="modulepreload" href="js/law.js">
<link rel="modulepreload" href="js/rule.js">
<script>(function(){{var r={json.dumps(ROUTES, separators=(',', ':'))},p=new URLSearchParams(location.search).get('page');if(p!==null){{var t=r[p]||'rule';history.replaceState(null,'',location.pathname+(t==='rule'?'':'#'+t));}}}})();</script>
<script src="fp-analytics.js" defer></script>
<script type="application/ld+json">{structured()}</script>
</head>
<body>
{SYMBOLS}
<a class="skip" href="#rule">Skip to the explainer</a>
<header class="top">
  <a class="brand" href="https://floatingpragma.ai/" aria-label="Pragma Research"><svg viewBox="0 0 15 14" aria-hidden="true"><use href="#caret"/></svg></a>
  <a class="brand" href="#rule">Particles <small>Observer Patch Holography</small></a>
  <span class="grow"></span>
  <nav aria-label="Backing">
    <a href="{PAPER}" target="_blank" rel="noopener">Paper</a>
    <a href="{LAW}SPEC.md" target="_blank" rel="noopener">Law</a>
    <a href="https://ldc.floatingpragma.ai/" target="_blank" rel="noopener">Collider</a>
  </nav>
  <button type="button" id="motion" aria-pressed="false" aria-label="Pause all motion" title="Pause all motion"><svg viewBox="0 0 16 16" aria-hidden="true"><path class="pause" d="M4 3h3v10H4zM9 3h3v10H9z"/><path class="play" d="M4.5 2.5v11l9-5.5z"/></svg></button>
</header>
<nav class="rail" aria-label="Steps">{rail}</nav>
<main>
{sections}
{live()}
{ledger()}
{story()}
{origins()}
</main>
<footer>
  <p>One fixed rule, run by cells that do not think. Everything on this page is a reading of their records.</p>
  <h2 class="papers-h">Papers</h2>
  <ul class="papers">
    <li>{link('Particles from Observer Consistency: The Excitations of the Reciprocal Seam Law', PAPER)}</li>
    <li>{link('Standard Model Gauge Structure under Complete-Response and Observer-Transport Premises', GAUGE)}</li>
    <li>{link('Recovering Observer Spacetime and Einstein Dynamics from Overlap Consistency', SPACETIME)}</li>
    <li>{link('Observers Who Read Their Universe into Existence: Finite Consensus and the Reconstruction of Standard Physics', FLAGSHIP)}</li>
  </ul>
  <ul>
    <li>{link('Pragma Research · floatingpragma.ai', 'https://floatingpragma.ai/')}</li>
    <li>{link('Large Defect Collider', 'https://ldc.floatingpragma.ai/')}</li>
    <li>{link('The reciprocal seam law', LAW + 'README.md')}</li>
    <li>{link('Book', BOOK)}</li>
    <li>{link('All papers, proofs and code', 'https://github.com/FloatingPragma/observer-patch-holography')}</li>
    <li>{link('Source of this page', 'https://github.com/muellerberndt/oph-particles-model')}</li>
  </ul>
  <p class="contact">Contact: <a href="mailto:info@floatingpragma.ai">info@floatingpragma.ai</a></p>
</footer>
{dialogs}
<noscript><p class="noscript">The pictures on this page are drawn by a script. The explanations of every step are in the page text.</p></noscript>
<script type="module" src="js/main.js"></script>
</body>
</html>
"""


def redirect():
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>{e(TITLE)}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="{SITE}"><meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0;url=/">
<script>location.replace('/');</script>
<style>body{{background:#070b12;color:#a9b6cb;font:16px system-ui,sans-serif;display:grid;place-items:center;height:100vh;margin:0}}a{{color:#5ff2dc}}</style>
</head><body><p>This page has moved to <a href="/">How particles work</a>.</p></body></html>
"""


def recorded():
    """The digests of the recorded spheres that the browser checks its own pass against."""
    fixture = json.loads((ROOT / "tools/fixtures/law.json").read_text())
    levels = {k: dict(seed=2026120113, level=int(k), start=v["start"], end=v["end"], contacts=v["contacts"])
              for k, v in fixture["levels"].items() if k in ("2", "3", "4")}
    return ("// Written by tools/build_page.py from tools/fixtures/law.json: the recorded complete spheres of 320, 1,280 and "
            "5,120 cells.\n"
            f"export const LEVELS = {json.dumps(levels)};\n"
            "export const RECORDED = LEVELS[2];\n")


def main():
    (WEB / "index.html").write_text(page())
    (WEB / "js/recorded.js").write_text(recorded())
    (WEB / "about.html").write_text(redirect())
    (WEB / "404.html").write_text(redirect())
    (WEB / "sitemap.xml").write_text(f"""<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>{SITE}</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>
</urlset>
""")
    (WEB / "robots.txt").write_text(f"User-agent: *\nAllow: /\n\nSitemap: {SITE}sitemap.xml\n")
    (WEB / "CNAME").write_text("particles.floatingpragma.ai\n")
    (WEB / ".nojekyll").write_text("")
    steps = "\n".join(f"- [{s['title']}]({SITE}#{s['id']}): {s['lead']}" for s in STEPS)
    defect_steps = "\n".join(f"  - [{s['level']}: {s['title']}]({SITE}#{s['id']}): {s['lead']}" for s in DEFECT_STEPS)
    (WEB / "llms.txt").write_text(f"""# How particles work in Observer Patch Holography

> {DESCRIPTION}

Observer Patch Holography (OPH) is a theory of fundamental physics by Pragma Research. Its screen is a sphere of
native observers: cells that read, compare, repair and write by one fixed rule, the reciprocal seam law. This page
shows step by step how the lasting patterns of that law work and what observers read about them.

## Steps
{steps}
- [From a defect to a particle]({SITE}#excitations): {DEFECT_LEAD}
{defect_steps}
- [Where particles live]({SITE}#live)
- [What is known, what is open]({SITE}#open)

## Where particles live
{LIVE_LEAD}

[Figure]({SITE}img/oph-schematic.webp): {SCHEMATIC_CAPTION}

{chr(10).join(f"{i + 1}. {t}: {w}" for i, (t, w, _) in enumerate(CHAIN))}

## Read from the records
{chr(10).join(f"- {a}: {b}" for a, b in KNOWN)}

## Open
{chr(10).join(f"- {a}: {b}" for a, b in OPEN)}

## Observer Patch Holography in five parts
{chr(10).join(f"{i + 1}. {t}: {w}" for i, (t, w) in enumerate(FIVE))}

## Builds on
{chr(10).join(f"- {t}: " + ", ".join(f"[{a}]({u})" for a, u in cites) + f". {here}" for t, cites, _, here, _ in ORIGINS)}

## Sources
- [Paper: Particles from Observer Consistency: The Excitations of the Reciprocal Seam Law]({PAPER})
- [Gauge paper: Standard Model Gauge Structure under Complete-Response and Observer-Transport Premises]({GAUGE})
- [Spacetime paper: Recovering Observer Spacetime and Einstein Dynamics from Overlap Consistency]({SPACETIME})
- [Flagship: Observers Who Read Their Universe into Existence]({FLAGSHIP})
- [The whole story in five parts]({STORY})
- [The reciprocal seam law: specification]({LAW}SPEC.md)
- [Scorecard of the law]({LAW}SCORECARD.md)
- [Large Defect Collider](https://ldc.floatingpragma.ai/): the same content with the archived data
- [Observer Patch Holography](https://floatingpragma.ai/oph/)
- [The 352 pairs with their rates]({SITE}data/pairs.json)

Contact: info@floatingpragma.ai
""")
    print("wrote", ", ".join(sorted(p.name for p in WEB.iterdir() if p.is_file())))


if __name__ == "__main__":
    main()
