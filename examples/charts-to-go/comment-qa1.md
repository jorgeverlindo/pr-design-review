---

### 1. Pasted Brazilian numbers are read 1,000 times too small

**What happens:** Paste a Column chart table from a Brazilian sheet, with cells like "R$ 1.234,50" and "R$ 3.870,40". The axis goes from 0 to 4.0: every value is read as 1.2345, 3.8704. The paste notice still says "Comma decimals, currency and percent signs were read as numbers."

**In the prototype:** The same paste reads 1234.5 and 3870.4. The axis goes from 0 to 4.0K, with steps of 800.

**The ticket:** Criterion 1: "Given a user pastes a cell like `1.234,5` or `R$ 2.500,00`, then the value is read with the comma as the decimal separator (1234.5 and 2500)."

**What to do:** Fix it in the PR: when a cell has both a dot and a comma, the one that comes last is the decimal separator.

<img width="1050" alt="finding-01" src="https://jorgeverlindo.github.io/pr-design-review/examples/charts-to-go/img/qa1/1.jpg" />

**Problem: "R$ 1.234,50" is drawn as 1.2**
1. The axis tops out at 4.0. The six months are drawn between 1.2 and 3.9.
2. The cell holds "R$ 1.234,50", one thousand two hundred thirty-four reais.
3. The notice says comma decimals were read as numbers, so nothing warns the user.

**Expected: The same paste on an axis up to 4.0K**
1. 0, 800, 1.6K up to 4.0K: "R$ 1.234,50" is 1234.5 and the June column reaches 3870.4.

---

### 2. The stacked tooltip's Total leaves out Other

**What happens:** On a Stacked column with 10 series, hover Jun. The tooltip lists Other at 98 and Total at 2,086. 2,086 is the sum without Other; with it, the column adds up to 2,184.

**In the prototype:** Hovering Jun lists every series, Other at 180, and Total at 2,184, the full height of the column.

**The ticket:** Criterion 4: "hovering a category shows each series and a Total row with the sum of every stacked segment, Other included."

**What to do:** Fix it in the PR: add Other to the Total, so the Total always matches the column's height.

<img width="1050" alt="finding-02" src="https://jorgeverlindo.github.io/pr-design-review/examples/charts-to-go/img/qa1/2.jpg" />

**Problem: Total is 2,086, without Other**
1. Other is in the list, at 98.
2. Total is 2,086: the other series without Other. The column is 2,184 tall.

**Expected: Total is 2,184, Other included**
1. Total is 2,184, every segment of the Jun column, Other included.

---

### 3. Columns are 36px and rounded at both ends

**What happens:** A new chart opens with Bar width at 36px. On Grouped column, each column is 36px wide and its corners are rounded at the baseline too, so the columns float above the axis.

**In the prototype:** Bar width starts at 24px, and the hint under it says "24 px or thinner reads best." Corners are rounded 4px on the data end only; the baseline is square and sits flat on the axis.

**The ticket:** Criterion 2: "Bars and columns are 24px wide at most, rounded on the data end only, with a square baseline."

**What to do:** Fix it in the PR: set the default Bar width back to 24px and keep the baseline corners square.

<img width="1050" alt="finding-03" src="https://jorgeverlindo.github.io/pr-design-review/examples/charts-to-go/img/qa1/3.jpg" />

**Problem: 36px columns, rounded on the baseline too**
1. Americas, Q1 '25: 36px wide.
2. The corners at the baseline are rounded, so the column lifts off the axis.

**Expected: 24px columns, square on the baseline**
1. 24px wide, 4px radius on the data end.
2. Square corners at the baseline: the column sits flat on the axis.

---

### 4. A one-series chart shows a legend

**What happens:** On a Column chart with one series ("Signups"), a legend with one item, "Signups", sits under the subtitle.

**In the prototype:** No legend with one series. The title names what is drawn, and the plot starts right under the subtitle.

**The ticket:** Criterion 3: "The legend shows only when the chart has two or more series. A single series is named by the title."

**What to do:** Fix it in the PR: draw the legend only from two series up.

<img width="1050" alt="finding-04" src="https://jorgeverlindo.github.io/pr-design-review/examples/charts-to-go/img/qa1/4.jpg" />

**Problem: A one-item legend under the subtitle**
1. "Signups" is the only series. The legend repeats it and pushes the plot down.

**Expected: No legend with one series**
1. Title and subtitle, then the plot. No legend: the title, "Signups by channel", names the series.

---

### 5. Other: group past 7 series or past 8? (needs PM input)

**What happens:** With 10 series, the build keeps 8 and groups 2 into Other, as the ticket says. The palette has 7 colors, so the 8th series, Events, is drawn in the same grey as Other. The legend shows two grey swatches, and the two top segments of each column can't be told apart.

**In the prototype:** The prototype keeps 7 series, one per palette color, and groups the rest into Other. Every series has its own color and Other is the only grey.

**The ticket:** Criterion 5: "When a chart has more than 8 series, the smallest by total are grouped into one "Other" series."

**What to do:** Question for the PM: keep the ticket's 8 (and add an 8th color to every palette), or the prototype's 7? Proposal: 7, the palette's size, and update the ticket.

<img width="1050" alt="finding-05" src="https://jorgeverlindo.github.io/pr-design-review/examples/charts-to-go/img/qa1/5.jpg" />

**Problem: Events and Other share one grey**
1. Events, the 8th series, has the Other grey: two grey swatches in the legend.
2. In Jun, Events and Other are two grey segments stacked together.

**Expected: 7 series and Other**
1. 7 colors, then Other in grey. Events and the smaller series are inside Other.

---
