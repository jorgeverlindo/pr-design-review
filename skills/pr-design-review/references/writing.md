# Writing the findings

The reader is a developer who didn't see the prototype in detail and a PM who has ten other PRs. They should understand each item in one read and know exactly what to change.

## Kinds

| kind | Label | Color | Use when |
|---|---|---|---|
| `diff` | Built differently | #E17613 | It works, but doesn't match the prototype (layout, component, size, copy, missing state). |
| `broken` | Broken flow | #D2323F | Something doesn't work: wrong data, stale list, error, a step that can't be finished. |
| `pm` | Needs PM input | #0E8A8A | The ticket and prototype don't settle it, or the user wants to propose a change. The dev can't fix it alone. |
| `opt` | Optional | #686576 | Out of the ticket but worth doing (polish, a nearby inconsistency). Says "if there is room in this PR, otherwise a separate ticket". |
| Works | Works | #2E8B57 | Not a finding. One line per thing that matches, in the Works list. |

## The four parts

**Title**: the problem in one line, as a fact. "Pasted Brazilian numbers are read 1,000 times too small". For `pm`, a question is fine: "Other: group past 7 series or past 8?". No "Issue with...", no kind prefix ("Optional:"), the kind is shown next to it.

**What happens**: the steps you took and what you saw, with the real names and copy. "Paste a table with "R$ 1.234,50" in a cell. The column chart's axis goes from 0 to 4.0: the cell is read as 1.2345. The paste notice says "Comma decimals, currency and percent signs were read as numbers.""

**In the prototype**: what the design does, with the specs a dev needs to build it. "Columns 24px wide, 4px radius on the data end only, square on the baseline." If the prototype doesn't cover it, say so: "Export isn't in the prototype."

**The ticket**: a word-for-word quote of the sentence that applies, with the section if it helps. If the ticket says nothing: "Not in PROJ-123."

**What to do**: one action.
- `diff` / `broken`: "Fix it in the PR: when a cell has both a dot and a comma, the last one is the decimal separator."
- `pm`: the question, and the user's proposal if they have one. "Proposal for the PM: keep the prototype's 7, the palette's size, and change the ticket."
- `opt`: "If there is room in this PR, ... Otherwise, a separate ticket."

## Keyframe notes

Each card has a short title and numbered notes that match the numbered boxes. A note says what the box shows, in one or two sentences. The PROBLEM card describes what is wrong; the EXPECTED card gives the spec. Keep the specs in the notes too: the image travels without the text (Slack, Jira).

The EXPECTED card is usually the prototype at the same state. When the prototype doesn't have the screen, use another honest reference and say which in the label (`"label": "EXPECTED · SAME PREVIEW AFTER RELOAD"`), or leave the finding with the PROBLEM card only.

## Style

- Short sentences. Present tense. Active voice.
- Exact copy from the UI in double quotes. Names of screens and controls as they appear ("Bar width", "Stacked column").
- Numbers with units: 36px, 12/16, #CAC9CF, 9.2%. Measure, don't estimate; when you must estimate, say "about".
- No filler or hedging: no "it seems", "it might be worth", "consider", "ensure", "robust", "seamless", "leverage".
- No middle dots or em dashes in prose (the labels in the images use "·", that's fine). Use commas, colons or a new sentence.
- Don't blame. "The field is a different one", not "the dev used the wrong field".
- Don't repeat the same finding in two items; one problem, one item. Several small differences in one component can be one item with numbered notes.

## Works, Not tested, Notes

- **Works**: one line per behavior, specific enough to be useful as regression notes. "Pasting asks first: "Pasting replaced the table", with Append instead and Undo paste." ...
- **Not tested**: what and why. "The restricted view (a user who isn't in the group): needs a second account."
- **Notes**: environment and account used, the prototype view compared against, test data you changed and put back, and anything that isn't a finding but the reader should know.
