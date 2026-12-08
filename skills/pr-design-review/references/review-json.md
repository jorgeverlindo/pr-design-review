# review.json

One file per ticket. Every QA round is an entry in `rounds`, oldest first. `assets/example-review.json` is a full example.

```json
{
  "ticket": "CTG-12",
  "ticketTitle": "Bar charts: locale numbers, legend and Other grouping",
  "slug": "ctg-12",
  "rounds": [
    {
      "id": "12",
      "qa": 1,
      "pr": "12",
      "date": "Dec 2, 2026",
      "sub": "bar charts",
      "prUrl": "https://github.com/<org>/<repo>/pull/12",
      "previewUrl": "https://pr-12.preview.example.app/",
      "findings": [
        {
          "kind": "diff",
          "area": "Bar marks",
          "title": "Columns are 36px and rounded at both ends",
          "what": "...", "proto": "...", "ticket": "...", "todo": "...",
          "cards": [
            {
              "kind": "problem",
              "title": "36px columns, rounded on the baseline too",
              "file": "p-bars.png",
              "marks": [{ "box": [1286, 132, 1462, 307] }, { "box": [1227, 320, 1520, 426] }],
              "notes": ["First note, for box 1.", "Second note, for box 2."]
            },
            {
              "kind": "expected",
              "title": "24px columns, square on the baseline",
              "file": "x-bars.png",
              "marks": [{ "box": [1296, 104, 1532, 200] }],
              "notes": ["..."]
            }
          ]
        }
      ],
      "works": ["..."],
      "notTested": ["..."],
      "notes": ["..."]
    }
  ]
}
```

## Fields

Top level:
- `ticket`: the ticket key (Jira, Linear, GitHub issue). `ticketTitle`: shown in the page's eyebrow. `slug`: folder name, defaults to the ticket in lowercase.

Round:
- `id`: unique per round, usually the PR number (or `12-2` for a second round on the same PR). Used in `?v=`.
- `qa`: round number, 1, 2, ... Images go in `img/qa<qa>/`.
- `pr`, `date` (as shown, "Dec 2, 2026"), `sub` (2 to 4 words for the picker).
- `findings`, `works`, `notTested`, `notes`. Strings may contain simple HTML (`<b>`, `<code>`) for the page; keep it out of anything that goes in the comment.

Finding:
- `kind`: `diff`, `broken`, `pm` or `opt` (see writing.md).
- `area`: 1 to 3 words, the part of the screen ("Stacked tooltip").
- `title`, `what`, `proto`, `ticket`, `todo`: the four parts.
- `cards`: one or two. The first is normally the `problem` card.

Card:
- `kind`: `problem` (red) or `expected` (green). `label` overrides the green tag text, e.g. `"EXPECTED · SAME PREVIEW AFTER RELOAD"`.
- `title`: defaults to the finding's title.
- `file`: the screenshot, relative to `--src`. PNG or JPG.
- `marks`: boxes `[x0, y0, x1, y1]` in the screenshot's pixels. `n` overrides the number shown.
- `notes`: one per mark, same order.
- `crop` `[x0, y0, x1, y1]`: show only this part of the screenshot. Good for a panel or a field.
- `dispW`: width the crop is drawn at, up to 1482. Use 1100 for a panel, 640 for a card-sized detail.
- `frame` `[w, h]`: the coordinate space of `marks` and `crop` when it isn't the file's own size (for example, you measured on a 1568×713 view of a 784×357 capture).

## Getting the coordinates

Open the screenshot with Read and note the pixel positions of what you want to mark, or get them from the page while testing: `el.getBoundingClientRect()` times `devicePixelRatio` matches a screenshot taken at that ratio. Pad boxes by a few pixels so the border doesn't cover the content. Then look at the composed JPG and adjust.
