# STRATA: 1 in 5 Billion · 地层志：五十亿分之一

**STRATA: 1 in 5 Billion**（**地层志：五十亿分之一**）is an original, MIT-licensed bilingual (**简体中文 / English**) pixel-art paleobiology and deep-time fossil collection game for the web. Inspired by combinatorial rarity card archives, *Strata* maps every integer species ID in `[1, 5,000,000,000]` bijectively onto 4.0 billion years of Earth history—from Archean stromatolitic cherts (`4000 Ma`) to Late Pleistocene permafrost and tar seeps (`0.01 Ma`).

Players cleave sedimentary **Rock Nodules & Cores** (limestone, pyritic black shale, siderite concretions, fossiliferous amber, chert, chalk, coal balls, sandstone bonebeds, and crystal geodes) to uncover pixel-art **Museum Specimen Plates** graded from diagnostic micro-elements (`Grade 0`) to Konservat-Lagerstätte soft-tissue marvels (`Grade 4`).

---

## Scientific & Paleobiological Grounding

1. **5-Billion-Species Deep-Time Pool + Curated PBDB Holotypes**
   - Partitions `5,000,000,000` extinct and extant lineages across **13 ICS chronostratigraphic intervals** (`Archean` through `Cenozoic`) with authentic International Commission on Stratigraphy (ICS) color standards.
   - Pairs procedural extinct taxa (`99.9%` extinct) with **44 curated Paleobiology Database (PBDB) iconic & holotype species** (*Anomalocaris canadensis*, *Opabinia regalis*, *Tiktaalik roseae*, *Tullimonstrum gregarium*, *Helicoprion bessonowi*, *Archaeopteryx lithographica*, *Spinosaurus aegyptiacus*, *Tyrannosaurus rex*, *Latimeria chalumnae*, *Lingula anatina*, and more).
2. **Foote & Sepkoski Taphonomic Filter**
   - Distinguishes the *true biological species pool* (where Cenozoic terrestrial insects represent ~32.7% of all species) from *general sedimentary outcrop recovery* via clade-specific preservation probabilities (`pPres`), while dedicated **Fossiliferous Amber** and **Konservat-Lagerstätte** nodules unlock unmineralized diversity.
3. **Physiological, Ecological & Anatomical Invariants**
   - **Atmospheric Oxygen Ceilings:** Enforces Payne et al. (2009) two-step $p\text{O}_2$ maximum biovolume ceilings across the Great Oxidation Event and Neoproterozoic Oxygenation Event, plus Phanerozoic Cope's Rule drift.
   - **Salinity & Lithology Matching:** Stenohaline marine clades (*Radiolaria*, *Ammonoidea*, *Trilobita*, *Crinoidea*, *Spiriferida*) strictly inhabit marine formations across **68 global fossiliferous formations**, while amber inclusions enforce strict adult biovolume caps ($\log_{10} V \le 3.5\text{ mm}^3$).
   - **Clade-Normalized Evolutionary Adaptations:** 59 phylogenetically and temporally gated functional/ecological adaptations with mutual-exclusion groups (`exclGroup`) so traits fire at balanced rates across eras without anatomical chimaeras.
   - **Jablonski Range-Abundance Coupling & Big-Five Truncation:** Species durations couple log-abundance to clade turnover rates and truncate against major Earth mass extinctions (*Hirnantian*, *Kellwasser–Hangenberg*, *End-Permian Great Dying*, *End-Triassic CAMP*, *K–Pg Chicxulub Impact*).

---

## Gameplay Features

- **Tactile Rock-Cleaving Bench:** Tap/strike with a rock hammer or swipe across bedding planes to fracture nodules with lithology-tuned WebAudio synthesis and pixel rock-chip bursts, or batch-cleave queued Field Talus cobbles (`Space` shortcut supported).
- **True-Grid Procedural Pixel Art (`112×68` & `80×80`):** Bayer-dithered rock slabs across 9 lithologies, 30 clade & holotype pixel sprite renderers, and dynamic `Grade 0–4` taphonomic clipping, pyrite glints, and soft-tissue carbon halos.
- **39 Geological Nodule & Pack Types:** Includes 8 famous Lagerstätten windows (*Burgess Black Shale*, *Fossiliferous Amber*, *Mazon Siderite Concretion*, *Solnhofen Plattenkalk*, *Jehol Tuff*), 8 clade packs, 5 era packs, 10 regional bedrock packs, *Holotype Vault Slabs*, and *Type-Species Dedications* (`sp. nov.` named after the player using ICZN gender inflection).
- **Field Outcrop Supply & Progression:** Charge your 10-cell Stratigraphic Core to earn Level-Up Geode Chests, claim free 5-minute Field Talus restocks, collect 6 rotating free outcrop nodules every 15 minutes, and unlock **36 Paleobiology Trophy Tracks**.
- **Bilingual Paleobiology Localization (`简体中文 / EN`):** Instant one-click `EN / 简体` switcher in the top bar translating all 13 ICS intervals, 68 formations, 26 morphogroups, 59 adaptations, 44 PBDB holotypes, 39 rock packs, 36 trophy tracks, burial vignettes, and shareable PNG plates, with bilingual catalog search.
- **125-Bit Specimen Seal & PNG Scanner:** Export `600×840` Museum Specimen Plates embedded with a `12×12` binary pixel matrix seal (or 25-character Base32 code) and scan shared PNGs directly in the browser via flood-fill computer vision.

---

## Quick Start & Build Commands

Requires **Node.js 22+**.

```bash
# Install dependencies
npm install

# Start local Vite development server
npm run dev

# Re-run Monte Carlo paleobiological quantile & score calibration (60,000 specimens)
npm run calibrate

# Run statistical & paleobiological invariant verification suite
npm run test:stats

# Build production web assets into dist/
npm run build

# Build zero-dependency portable single-file HTML bundle (dist/strata-standalone.html)
npm run build:single
```

---

## Repository Structure

```text
strata-game/
├── index.html                  # App entry shell
├── LICENSE                     # MIT License
├── ATTRIBUTION.md              # PBDB CC BY 4.0 & paleobiology literature citations
├── scripts/
│   ├── calibrate_quantiles.ts  # 60k-specimen Monte Carlo quantile & score calibrator
│   ├── verify_game.ts          # Automated paleobiology & codec invariant test suite
│   └── bundle_singlefile.mjs   # Bundles Vite output into dist/strata-standalone.html
└── src/
    ├── main.ts                 # UI state controller, views, keyboard & particle FX
    ├── styles.css              # Basalt (dark) & Limestone (light) pixel-art museum theme
    ├── data/                   # 13 intervals, 68 formations, 26 morphogroups, 59 adaptations, 44 PBDB taxa
    ├── engine/                 # BigInt bijective RNG, specimen resolver, 39 packs, 125-bit seal codec
    ├── state/                  # Persistent localStorage archive & 36 trophy tracks
    ├── ui/                     # Interactive Specimen Plate, 6-axis SVG radar & seal modal
    └── visuals/                # 112x68 pixel specimen slab, 80x80 rock nodule & WebAudio synth
```

---

## License & Attribution

- **Source Code & Procedural Pixel Renderer:** Licensed under the [MIT License](./LICENSE).
- **Scientific & Taxonomic Reference Data:** Curated holotype metadata adapted from the [Paleobiology Database (PBDB)](https://paleobiodb.org/) under **CC BY 4.0**; chronostratigraphic stages and hex colors follow the International Commission on Stratigraphy (ICS). See [ATTRIBUTION.md](./ATTRIBUTION.md) for full literature citations.
