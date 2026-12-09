# STRATA: 1 in 5 Billion · 地层志：五十亿分之一

**STRATA: 1 in 5 Billion**（**地层志：五十亿分之一**）is an original, MIT-licensed bilingual (**简体中文 / English**) pixel-art paleobiology and deep-time specimen collection game for the web. *Strata* maps every integer species ID in `[1, 5,000,000,000]` bijectively onto 4.0 billion years of Earth history—from Archean stromatolitic cherts (`4000 Ma`) through Paleozoic and Mesozoic Lagerstätten to the **Holocene–Modern Living Biosphere** (`Present`).

Players cleave sedimentary **Rock Nodules & Cores** (limestone, pyritic black shale, siderite concretions, fossiliferous amber, chert, chalk, coal balls, sandstone bonebeds, subfossil peat, and crystal geodes) to uncover pixel-art **Museum Specimen Plates** graded from diagnostic micro-elements (`Grade 0`) to Konservat-Lagerstätte soft-tissue marvels (`Grade 4`).

---

## Scientific & Paleobiological Grounding

1. **5-Billion-Species Deep-Time Pool + 5,401 Curated Real Taxa**
   - Partitions `5,000,000,000` extinct and extant lineages across **14 chronostratigraphic intervals** (`Archean` through `Cenozoic` + `Holocene–Modern`) with International Commission on Stratigraphy (ICS) color standards.
   - Pairs procedural deep-time lineages with **5,401 curated real Paleobiology Database (PBDB) & extant iconic species** (`3,763` fossil taxa + `1,638` extant living species)—including *Anomalocaris canadensis*, *Opabinia regalis*, *Tiktaalik roseae*, *Helicoprion bessonowi*, *Archaeopteryx lithographica*, *Spinosaurus aegyptiacus*, *Tyrannosaurus rex*, *Latimeria chalumnae*, *Ginkgo biloba*, *Balaenoptera musculus*, and *Homo sapiens*.
2. **Foote & Sepkoski Taphonomic Filter**
   - Distinguishes the *true biological species pool* from *general sedimentary outcrop recovery* via clade-specific preservation probabilities (`pPres`), while dedicated **Fossiliferous Amber** and **Konservat-Lagerstätte** nodules unlock unmineralized diversity.
3. **Physiological, Ecological & Empirical Order-Statistic Invariants**
   - **Atmospheric Oxygen & Clade Biomechanical Ceilings:** Enforces Payne et al. (2009) two-step $p\text{O}_2$ maximum biovolume ceilings across the Great Oxidation Event and Neoproterozoic Oxygenation Event, clade biomechanical ceilings, and Phanerozoic Cope's Rule drift.
   - **Empirical 360k-Sample Order-Statistic Ranking:** Calibrates all 6 paleobiological axes (*Biovolume*, *Persistence*, *Preservation*, *Abundance*, *Ecospace*, *Distinctiveness*) with strict physical monotonicity across the `[1 .. 5,000,000,000]` rank spectrum.
   - **Salinity & Lithology Matching:** Stenohaline marine clades strictly inhabit marine formations across **133 global formations**, while amber inclusions enforce strict adult biovolume caps ($\log_{10} V \le 3.5\text{ mm}^3$).
   - **Clade-Normalized Evolutionary Adaptations:** **78** phylogenetically and temporally gated functional/ecological adaptations with mutual-exclusion groups (`exclGroup`).

---

## Gameplay Features

- **Tactile Rock-Cleaving Bench:** Strike with a rock hammer or swipe across bedding planes to fracture nodules with lithology-tuned WebAudio synthesis and pixel rock-chip bursts, or batch-cleave queued Field Talus cobbles (`Space` shortcut supported).
- **True-Grid Procedural Pixel Art (`112×68` & `80×80`):** Bayer-dithered rock slabs across 9 lithologies, **62** clade & holotype pixel sprite archetypes, and dynamic `Grade 0–4` taphonomic clipping, pyrite glints, and soft-tissue carbon halos.
- **69 Geological Nodule & Pack Types:** World Lagerstätten (*Burgess*, *Chengjiang*, *Fezouata*, *Rhynie Chert*, *Hunsrück Slate*, *Mazon Creek*, *Posidonia*, *Solnhofen*, *Jehol*, *Hell Creek*, *Messel*, *Amber*), clade & guild slabs, era cores, 10 regional bedrock packs, Modern Biosphere & clade spotlight packs, *Holotype Vault Slabs*, and *Type-Species Dedications* (`sp. nov.` named after you).
- **4 Interactive Museum Catalog Views:**
  - **Plate Grid (`图版网格`):** `Large / Medium / Small` grid density + **19** bilingual sorting modes, quick-sort chips, and active metric badges.
  - **Categorize (`属性分类`):** Host Matrix (`9` rock facies), Skeletal Phase (`7` biominerals), and Material (`7` preservation types).
  - **Phylogeny (`系统发育树`):** Collapsible monophyletic cladogram across **161** subclades.
  - **Bedrock (`岩床剖面`):** Chronostratigraphic column ordered by stratum depth.
- **100% Bilingual (`简体中文 / EN`):** Instant `EN / 简体` switcher translating every taxon, common name, formation, adaptation, pack, trophy track, geological age, and shareable PNG plate.
- **125-Bit Specimen Seal & PNG Scanner:** Export `600×840` Museum Specimen Plates embedded with a `12×12` binary pixel matrix seal (or 25-char Base32 code) and scan shared PNGs directly in the browser.

---

## Deploying to GitHub Pages

This folder (`strata-game/`) is a standalone Git repository pre-configured with:
- Relative Vite asset paths (`base: './'` in `vite.config.ts`), so it works automatically at **any** project URL (`https://<username>.github.io/<repo-name>/`) or custom root domain without editing config files.
- `.nojekyll`, `404.html` SPA fallback, SVG pixel favicon, and an automated GitHub Actions workflow (`.github/workflows/deploy-pages.yml`).
- Downloadable zero-dependency offline single-file HTML bundles generated alongside the web app at `/strata-standalone.html`.

### 3-Step Deployment

1. **Create a new GitHub repository** (e.g. `strata-deep-time`) on GitHub (leave *"Initialize with README"* unchecked).
2. **Push this folder to GitHub:**
   ```bash
   cd strata-game
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
3. **Enable GitHub Pages (one time):**
   - Open your repository on GitHub → **Settings** → **Pages**.
   - Under **Build and deployment → Source**, select **GitHub Actions**.
   - The **Deploy to GitHub Pages** workflow runs `npm ci`, verifies all 16 paleobiology & engine test suites (`npm run test:stats`), builds `./dist` (`npm run build:pages`), and publishes your live game URL automatically on every push to `main`!

---

## Local Development & Build Commands

Requires **Node.js 22+**.

```bash
# Install dependencies
npm install

# Start local Vite development server
npm run dev

# Run all 16 paleobiological, statistical & bilingual verification suites
npm run test:stats

# Build GitHub Pages production bundle into dist/ (and preview locally)
npm run build:pages
npm run preview

# Build local double-clickable single-file offline HTML bundles into dist/
npm run build:single
```

---

## License & Attribution

- **Source Code & Procedural Pixel Renderer:** Licensed under the [MIT License](./LICENSE).
- **Scientific & Taxonomic Reference Data:** Curated holotype metadata adapted from the [Paleobiology Database (PBDB)](https://paleobiodb.org/) under **CC BY 4.0**; chronostratigraphic stages and hex colors follow the International Commission on Stratigraphy (ICS). See [ATTRIBUTION.md](./ATTRIBUTION.md) for full literature citations.
