---

### 1. Columns are still rounded at the baseline

**What happens:** Bar width now starts at 24px, as in the prototype. The corners at the baseline are still rounded 4px, so each column lifts off the axis by its radius.

**In the prototype:** Corners are rounded 4px on the data end only; the baseline is square and sits flat on the axis.

**The ticket:** Criterion 2: "Bars and columns are 24px wide at most, rounded on the data end only, with a square baseline."

**What to do:** Fix it in the PR: draw the baseline corners square. The 4px radius stays on the data end.

<img width="1050" alt="finding-01" src="https://jorgeverlindo.github.io/pr-design-review/examples/charts-to-go/img/qa2/1.jpg" />

**Problem: Rounded corners on the baseline**
1. 24px now, but the corners at the baseline are still rounded: the column lifts off the axis.

**Expected: 24px columns, square on the baseline**
1. Square corners at the baseline: the column sits flat on the axis.

---

### 2. Other: group past 7 series or past 8? (needs PM input)

**What happens:** Unchanged from QA 1, waiting on the PM. With 10 series, the build keeps 8 and groups 2 into Other, as the ticket says. The palette has 7 colors, so the 8th series, Events, is drawn in the same grey as Other. The legend shows two grey swatches, and the two top segments of each column can't be told apart.

**In the prototype:** The prototype keeps 7 series, one per palette color, and groups the rest into Other. Every series has its own color and Other is the only grey.

**The ticket:** Criterion 5: "When a chart has more than 8 series, the smallest by total are grouped into one "Other" series."

**What to do:** Question for the PM: keep the ticket's 8 (and add an 8th color to every palette), or the prototype's 7? Proposal: 7, the palette's size, and update the ticket.

<img width="1050" alt="finding-02" src="https://jorgeverlindo.github.io/pr-design-review/examples/charts-to-go/img/qa2/2.jpg" />

**Problem: Events and Other share one grey**
1. Events, the 8th series, has the Other grey: two grey swatches in the legend.
2. In Jun, Events and Other are two grey segments stacked together.

**Expected: 7 series and Other**
1. 7 colors, then Other in grey. Events and the smaller series are inside Other.

---
