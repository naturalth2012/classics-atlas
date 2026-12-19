![The bookshelf and atlas panel: three books on the left, a relation graph and a source-comparison card on the right](preview.svg)

# Classics Atlas

Three Chinese classics in one knowledge-graph plugin: **Journey to the West**, **Romance of the Three Kingdoms** and **Dream of the Red Chamber**. The sidebar panel and the agent tools read the same dataset, so asking "who is Cao Cao" gives the same answer the page shows.

## Three books, three different structures

These are not one dataset with three titles swapped in. Each book is organised by its own narrative shape:

- **Journey to the West — task chain**: all 81 trials, each anchored to its original name and chapter in the 99th-chapter register. 64 characters with 153 relations, plus the fates of 31 demons (65.5% survival, denominator 29, excluding those the novel leaves unstated).
- **Romance of the Three Kingdoms — faction chronicle**: 124 characters with 360 relations, 58 dated events spanning 184–280 CE, and 30 romance-versus-history comparisons. Faction size and connection density are readable year by year.
- **Dream of the Red Chamber — household network**: 50 characters with 173 relations, 68% of edges inside the Jia household, 31 events and 8 difference entries.

Five more titles are staged but not written (Classic of Mountains and Seas, Water Margin, Strange Tales, The Plum in the Golden Vase, The Scholars). They appear on the shelf as "in preparation" and cannot be opened — a blank panel is worse than an honest label.

## Panels

- **Shelf** — ordered by date of composition; each card shows its character count and latest change.
- **Atlas** — browse characters, places, artifacts, glossary terms and quotes, with search and relation-type filters.
- **Relation graph** — force-directed, with shortest-path lookup between any two characters and centrality rankings (degree and betweenness).
- **Timeline** — filter by era; the Three Kingdoms runs on CE years, the other two on chapter numbers.
- **Source layers** — separates the base text, historical records and adaptations (the 1986 CCTV series, *Black Myth*, and others), stating for each entry what one side says, what the other says, and why the difference matters.
- **Passage anchors** — direct quotations with chapter references. Passages not yet checked word by word are labelled as such rather than presented as verified.
- **Reading paths** — three routes per book, each explaining what to read first and why. The interpretive stance is printed at the top of the page.
- **Recomputable statistics** — centrality, graph density, source composition, trial gaps and demon survival rate, each carrying its sample size and scope.

## Agent tools

Sixteen tools share the panel's engine:

| Tool | Purpose |
| --- | --- |
| `classics_search` | Search characters, places, artifacts, terms and events |
| `classics_detail` | Full dossier for any entity |
| `classics_relation` | Shortest relation path between two characters, hop by hop |
| `classics_timeline` | Filter events by era or character |
| `classics_graph` | Whole-graph statistics, one character's neighbours, or a path |
| `classics_levels` | The trial sequence (81 for Journey to the West) |
| `classics_journey` | Every event one character passes through, in order |
| `classics_theme` | A theme's competing positions and open discussion |
| `classics_meta` | Plot outline, source differences, tier notes |
| `classics_passages` | Passage anchors with chapter references |
| `classics_faction` | A faction's members, cross-faction edges and active years |
| `classics_compute` | Recomputable statistics with sample sizes |
| `classics_guides` | Curated reading paths |
| `classics_quiz` | Deterministically generated questions with evidence |
| `classics_ask` | Free-form questions answered from the structured data |
| `classics_ask_ai` | Retrieves passages first, then answers with a source id per claim |

`classics_ask_ai` cites `[source: passage-id]` on each assertion. `classics_quiz` builds its questions from the data deterministically — the same input always yields the same paper — and every question carries its evidence.

## Data confidence

Every record carries a source layer and a verification state, and every statistic states its sample size and scope. Measured now:

- Journey to the West: source coverage 100%, verified 208/226 (92%), 18 unverified.
- Romance of the Three Kingdoms: coverage 100%, verified 238/263 (90%), 25 unverified.
- Dream of the Red Chamber: coverage 100%, verified 130/130 (100%).

Unverified records are labelled in the interface rather than hidden or quietly filled in. That is the plugin's design rule: **show "unverified" rather than pretend it was checked.**

## Usage and limits

Enable the plugin, then open **📖 Classics Atlas** in the left sidebar and pick a book.

- All data ships with the plugin and works offline; no network requests are made.
- Notes and reading progress stay in local browser storage and are never uploaded.
- `classics_ask_ai` needs a working model. The other fifteen tools and every panel are pure local computation.
- Data is compiled by hand from the public texts and common editions; defer to the originals for detail.

## Development checks

```bash
node scripts/selfcheck.mjs      # data integrity, engine behaviour, routes and manifest (673 checks)
node scripts/probe.mjs          # renders every tab without a browser
node scripts/verify-compute.mjs # cross-checks the recomputable statistics
```
