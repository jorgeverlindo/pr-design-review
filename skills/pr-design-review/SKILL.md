---
name: pr-design-review
description: Design review (UX QA) of a developer's pull request against the designer's prototype and the ticket (Jira, Linear or a GitHub issue). Reads the ticket, tests the PR's preview link in the user's Chrome (Claude in Chrome), compares every screen with the prototype, and produces numbered findings with annotated keyframes (red PROBLEM / green EXPECTED), then fills the GitHub review comment and publishes a navigable QA page (/qa/<ticket>) or a shareable Artifact. Use this whenever someone shares a GitHub PR link, a preview link (pr-NNNN.preview...), or asks to "QA", "review the PR", "design review", "compare dev with the prototype", "check what the dev built", "fazer o QA do PR", "revisar o PR", "comparar com o protótipo", even if they don't say "design review".
compatibility: Needs Claude in Chrome (mcp__claude-in-chrome__*) for the preview and GitHub, Node with Playwright for the images, and ideally a connector for the ticket tracker (Atlassian for Jira, Linear, or GitHub for issues).
license: MIT
metadata:
  version: 1.0.0
---

# PR design review

A developer opened a PR and sent the preview. The designer wants to know, item by item, where the build differs from the prototype and the ticket, written so the developer can fix it without a meeting and the PM can decide what needs a decision.

The output is always the same three things, so every review on the team looks the same:

1. **Findings**: numbered items, each with *What happens*, *In the prototype*, *The ticket*, *What to do*, and one annotated keyframe.
2. **The GitHub review comment**: the findings in Markdown, typed into the PR's review box for the user to add an intro and submit.
3. **The QA page**: a two-pane page (findings left, zoomable keyframes right, version picker per QA round), published in the user's prototype at `/qa/<ticket-slug>` or as an Artifact.

Talk to the user in their language. The findings, keyframes, comment and page are in English (the PR's language), unless the team says otherwise.

## What you need before testing

Gather these first. Ask only for what you can't find yourself.

| Input | Where it usually is | If missing |
|---|---|---|
| PR link | The user's message | Ask for it |
| Ticket (PROJ-123, a Linear issue, a GitHub issue) | PR title, branch name or description | Ask for it |
| Preview link | PR description or a bot comment (Vercel/preview deploy) | Ask the dev's preview URL |
| Prototype | Link in the thread, the user's Vercel prototype, or its repo | Ask: "Which thread or link has the design for this?" Don't review without it |
| Role to test as | The ticket (who the feature is for) | Ask which account the user is signed in with |

Read the **whole** ticket with the tracker's connector (for Jira, the Atlassian connector's `getJiraIssue`, plus its comments and linked tickets; for a GitHub issue, `gh issue view`): description, every acceptance criterion, out-of-scope notes. Quote it later word for word; "The ticket" line in each finding is a real quote, not a summary. If the connector isn't available, open the ticket in Chrome.

Read the PR page too: description, linked ticket, the files changed (to know which screens it touches) and earlier reviews. Earlier reviews by the user show the format and tone the team already uses; match them.

Study the prototype before the preview. Open every screen of the feature, every state (empty, locked, error, dialogs, tooltips) and, if you have the prototype's source, read the components: exact sizes, colors, copy and spacing come from the code, not from eyeballing a screenshot. List what the prototype does **not** cover, so later you can say "not in the prototype" instead of inventing an expected screen.

## Testing the preview

Load the skill `chrome-browser` first and follow it (one ToolSearch for the tools, `tabs_context_mcp`, then a new tab).

1. Tell the user you are opening the preview and that **they need to sign in there** (in their Chrome). Never type a password or a code; wait for them to say it's done.
2. Test as a user would, use case by use case from the ticket's acceptance criteria. For each one, check the result against the prototype and against the ticket.
3. Take a screenshot of every problem and of the matching prototype screen at the same state. Save them to a scratch folder with clear names (`p-editor.png` for preview, `x-editor.png` for prototype). Note each screenshot's pixel size: the marks in the keyframes are in those pixels.
4. Measure instead of guessing when the difference is visual: use `javascript_tool` with `getComputedStyle` on the preview and read the prototype's source. "40px tall, white, 16px text" vs "36px, #F9FAFA, 12px" is a finding; "looks bigger" isn't.
5. Note everything that **works** too. The Works list tells the dev what not to touch.
6. Note what you **could not test** and why (needs a second account, another role, two sessions, the API). That list goes on the page; it is not a failure.

Be careful with shared data. Preview environments are often shared with the team: don't create, delete or publish real records unless the test needs it, and ask before anything you can't undo. Put back what you change (unlock what you locked) and say so in Notes. Avoid clicking things that open a native browser dialog (`confirm`, `alert`); they freeze the extension.

If the user sends their own screenshots during the review, use them: they are evidence too.

## Writing the findings

Read `references/writing.md` before writing. The short version:

- One problem per finding, numbered in the order a user meets them.
- Each finding has a **kind**: `diff` Built differently, `broken` Broken flow, `pm` Needs PM input, `opt` Optional. Works is not a finding; it goes in the Works list.
- Four fixed parts: **What happens** (what you did and saw), **In the prototype** (what the design does, with specs), **The ticket** (a quote), **What to do** (one clear action; for `pm`, the question or proposal for the PM).
- Plain, direct sentences. Exact UI copy in quotes. Numbers with units and hex colors. No filler, no hedging, no "it seems", no middle dots or em dashes in prose.

**Show the list to the user before making images.** Give them the titles and kinds in chat and let them reorder, rewrite, merge or add items (they often know things you don't: a decision with the PM, a proposal they want to make). Rewrite with their words inside the same format. Images are the slow part; change the text first.

## Building the outputs

All three scripts read one `review.json`. The format, with every field explained, is in `references/review-json.md`; `assets/example-review.json` is a complete review to copy from (CTG-12 from the Charts to Go demo: 5 findings, two QA rounds).

Scripts need Node 18+; `compose.mjs` also needs Playwright. Run them from a folder where `playwright` resolves (the prototype repo usually has it), or install it with `npm i -D playwright`.

```bash
S=<this skill's folder>/scripts
node $S/compose.mjs review.json --src <screenshots dir> --out <img dir>        # keyframes: <img dir>/qa<N>/<n>.jpg
node $S/build-page.mjs review.json --img <img dir> --img-base <url path> --out <page>/index.html
node $S/comment.mjs review.json --img-url <public URL of img dir> --out comment.md
```

- **Keyframes**: one JPG per finding, 1540px wide. A red `PROBLEM · PR NNNN PREVIEW` card with numbered boxes and notes, then a green `EXPECTED · PROTOTYPE` card. Use `crop` and `dispW` to zoom on small areas (a panel, a field); the marks are drawn in the screenshot's own pixels. Look at every image after it is made (Read the JPG): boxes must sit on the right element and numbers must match the notes. Re-run with `--only 3,5` to redo some.
- **Page**: light only, Roboto, no decorative animation. Each QA round is a version in the picker; the newest opens first, `?v=<pr>` opens another.
- **Comment**: starts at the first `---`; the user writes the intro above it. Images use `<img width="1050">` and need a public URL (see below).

### Where the page goes

Ask the user which applies:

- **They have a prototype deployed (Vercel or similar) with a `/qa` area.** Create `public/qa/<ticket-slug>/index.html` and `public/qa/<ticket-slug>/img/qa<N>/<n>.jpg` there (slug = the ticket in lowercase, `ctg-12`). If there is a QA index page, add the ticket to it. Show the page locally before committing, then follow the repo's own release flow (branch, PR, merge). Commit and push only when the user says so. After deploy, check that the page and one image return 200.
- **They have a prototype but no `/qa` area yet.** Offer to create it with this same layout and naming, so the next reviews land next to each other.
- **No prototype online.** Offer a shareable Artifact: load `artifact-design`, build the page with `--img-base img`, and publish `index.html` with the JPGs as `files` (`img/qa1/1.jpg`, ...). Artifacts are private by default; the user shares the link.

### Images in the GitHub comment

GitHub only shows images from a public URL. With a deployed `/qa` page, point `--img-url` at it (`https://<prototype>/qa/<slug>/img`). Without one (Artifact links are private), generate with `--img-url UPLOAD`, ask the user to drag the JPGs into the comment box (or use Chrome's upload tool if it is available), then replace each `UPLOAD-qa1-N.jpg` placeholder with the GitHub attachment URL.

## Filling the review on GitHub

Offer it; do it only if the user says yes. Steps are in `references/github-review.md`. In short: open the PR's "Files changed" tab in a new tab, open **Review changes / Finish your review**, set the textarea's value with `javascript_tool` (so Markdown and image tags stay exact), check **Preview** shows every image, go back to **Write** and stop.

Never submit the review, choose Approve or Request changes, or post anything else. The user adds the intro and submits. Tell them where the tab is.

## Later rounds

When the dev pushes fixes, the next QA is a new round in the same `review.json` (`qa: 2`, the new PR or commit, its own findings, works, not tested). Re-test every open finding from the round before: fixed ones move to Works ("Finding 3 from QA 1 is fixed: ..."), the rest stay with the same wording. Rebuild the page; the picker now has both rounds.

## Checklist before handing over

- Every finding has the four parts, a kind, and a keyframe you looked at.
- Every quote from the ticket is exact; every spec has a unit.
- Works, Not tested and Notes are filled; Notes says which account and environment you used and what test data you changed.
- The page opens, every image loads, the picker works.
- The comment's images render in GitHub's Preview.
- Nothing was submitted, posted, committed or pushed without the user's yes.
