# PR design review

A skill for Claude that does the design review of a pull request: it opens the developer's preview, compares every screen with your prototype and the ticket, and hands you numbered findings with annotated screenshots, a filled-in GitHub review comment and a QA page you can share.

<a href="docs/media/hero.mp4"><img src="docs/media/hero.gif" alt="The QA page: a findings list on the left, annotated keyframes on the right, and a picker that switches between QA rounds" width="800"></a>

## What you get

For each PR, three things that always look the same, so every review on the team reads the same way:

1. **Findings.** Numbered items, one problem each, in four fixed parts: *What happens*, *In the prototype*, *The ticket* (a word-for-word quote) and *What to do*.
2. **Annotated keyframes.** One image per finding: a red PROBLEM card from the preview with numbered boxes, above a green EXPECTED card from the prototype.
3. **The GitHub review comment and a QA page.** The comment is typed into the PR's review box for you to read and submit. The page has the findings on the left, zoomable keyframes on the right, and one version per QA round.

<img src="docs/media/qa-page.png" alt="The QA page for CTG-12 on its second QA round" width="800">

## How it works

<img src="docs/media/how-it-works.svg" alt="You share the PR link, the ticket and the prototype. The skill reads everything, tests the preview in your Chrome and writes findings. You edit the list. It writes review.json and builds the keyframes, the GitHub comment and the QA page." width="800">

1. **You share the PR.** The skill finds the ticket and the preview link in it, and asks for the prototype if it can't find it.
2. **It reads everything first:** every acceptance criterion in the ticket, every screen and state of the prototype, and the prototype's source when it has it, so sizes and colors are measured, not guessed.
3. **It tests the preview in your Chrome,** use case by use case. You sign in yourself; it never types a password.
4. **It shows you the list before making any image.** You reorder, rewrite, merge, or add what only you know (a decision with the PM, a proposal).
5. **It builds the outputs** from one `review.json`: the keyframes, the comment and the page. Nothing is posted, submitted, committed or pushed without your yes.

## The four kinds of finding

Each finding has one kind. What works isn't a finding: it goes in a Works list, so the developer knows what not to touch.

| Kind | When | Example from the demo |
|---|---|---|
| <img src="docs/media/kind-broken.svg" alt=""> **Broken flow** | Something doesn't work, or gives a wrong result | Pasting `R$ 1.234,50` from a Brazilian sheet draws 1.2 instead of 1234.5 |
| <img src="docs/media/kind-diff.svg" alt=""> **Built differently** | It works, but doesn't match the prototype or the ticket | Columns are 36px and rounded at both ends; the design is 24px, rounded on the data end only |
| <img src="docs/media/kind-pm.svg" alt=""> **Needs PM input** | The prototype and the ticket disagree, or neither covers it | The ticket groups series into Other past 8, the prototype past 7: which one? |
| <img src="docs/media/kind-opt.svg" alt=""> **Optional** | A suggestion, not a blocker | None in this demo |

<table>
<tr>
<td width="50%"><b>1 · Broken flow</b><br><img src="examples/charts-to-go/img/qa1/1.jpg" alt="Keyframe: pasted Brazilian numbers are read 1,000 times too small"></td>
<td width="50%"><b>3 · Built differently</b><br><img src="examples/charts-to-go/img/qa1/3.jpg" alt="Keyframe: columns are 36px and rounded at both ends"></td>
</tr>
<tr>
<td><b>2 · Broken flow</b><br><img src="examples/charts-to-go/img/qa1/2.jpg" alt="Keyframe: the stacked tooltip's Total leaves out Other"></td>
<td><b>5 · Needs PM input</b><br><img src="examples/charts-to-go/img/qa1/5.jpg" alt="Keyframe: Other groups past 7 series or past 8"></td>
</tr>
</table>

## The example

Everything in this README comes from a real review of a seeded PR on [Charts to Go](https://chartstogo.io), a small chart builder:

- [`examples/charts-to-go/ticket-CTG-12.md`](examples/charts-to-go/ticket-CTG-12.md): the ticket, with five acceptance criteria.
- [`examples/charts-to-go/review.json`](examples/charts-to-go/review.json): the review, two QA rounds (five findings, then two after the fixes).
- [`examples/charts-to-go/comment-qa1.md`](examples/charts-to-go/comment-qa1.md): the GitHub comment for QA 1.
- [The QA page](https://jorgeverlindo.github.io/pr-design-review/examples/charts-to-go/), live.

## Install

**Claude Code** (as a plugin):

```
/plugin marketplace add jorgeverlindo/pr-design-review
/plugin install pr-design-review@pr-design-review
```

**Any agent that reads skills** (Claude Code, Cursor, Codex and others), with the [skills CLI](https://github.com/vercel-labs/skills):

```bash
npx skills add jorgeverlindo/pr-design-review
```

**By hand:** copy `skills/pr-design-review` into `~/.claude/skills/` (or your project's `.claude/skills/`).

**Claude.ai and the desktop app:** download `pr-design-review.skill` from the [latest release](https://github.com/jorgeverlindo/pr-design-review/releases/latest) and add it under Settings › Capabilities › Skills.

## Requirements

- **[Claude in Chrome](https://claude.com/chrome)**, to open the preview and the PR in your own browser, signed in as you.
- **Node 18+ and Playwright**, for the keyframes (`npm i -D playwright` in any folder).
- **A connector for your ticket tracker** helps: Atlassian for Jira, Linear, or GitHub for issues. Without one, the skill reads the ticket in Chrome.

## Use it

Share the PR and say what you want. It also triggers on its own when you paste a PR or preview link.

```
QA this PR against the prototype: https://github.com/acme/app/pull/482
```

```
Review the preview for PROJ-311. The design is at https://proto.acme.dev/billing
```

```
Second QA round on PR 482: the dev pushed fixes.
```

For a later round, the skill re-tests every earlier finding, marks what was fixed in the Works list, and adds a new version to the same QA page, so the picker shows the review's history.

## What it never does

- Types a password or a one-time code. You sign in; it waits.
- Submits a review, posts a comment, commits or pushes without your yes.
- Creates, deletes or publishes real records in a shared preview unless the test needs it, and it asks first.

## License

[MIT](LICENSE)
