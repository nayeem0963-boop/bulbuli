# Phase 4.5A — Same Whole, Equal Parts

Open **Fractions and Decimals** on the Math Academy map and choose **Start Same Whole, Equal Parts**, or visit `/math?lesson=same-whole-equal-parts`.

- Discover contrasts an unequally partitioned bar with equal parts. Two same-size bars show that 1/2 and 2/4 cover the same length.
- Understand lets learners choose the denominator, shaded count and how many pieces to split each part into. It shows that both numbers change together while the shaded length stays equal.
- Guided practice and four generated independent questions compare same-size whole bars with less than, equal to and greater than. Review shows each first response alongside the worked comparison. The model uses integer cross-products for exact comparisons.
- The lazy lesson lives in `src/catalog/fractions/`. It uses patterned SVG fills, standard digits, English and Bangla descriptions, the shared visual-choice assessment and the existing tab-local lesson record. Comparing amounts from different-size wholes and connecting tenths or hundredths to decimals remain separate objectives.

Tests exercise exact equality including zero and whole fractions, comparison across denominators, and seeded question validity. Chromium verified the invariant shaded widths, retries, deferred feedback, restart, Back, direct URLs, and keyboard and emulated touch in both languages at four widths and in both themes. Hosted acceptance, manual screen-reader testing and physical-device testing remain pending.

The route adds 17,446 raw bytes and 7,114 gzip bytes above the cold map. The fractions-specific JavaScript chunk accounts for 2,725 gzip bytes. See the [geometry batch report](PHASE-4-4B-D-GEOMETRY.md) for the before-and-after build comparison.
