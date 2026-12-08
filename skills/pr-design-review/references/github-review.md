# Filling the GitHub review

Only with the user's yes. The user writes the intro and submits.

## Format

The comment is what `comment.mjs` writes. For reference, one item looks like this:

```markdown
---

### 2. The stacked tooltip's Total leaves out Other

**What happens:** On a Stacked column with 10 series, hover Jun. Total says 2,086, ...

**In the prototype:** ...

**The ticket:** "a Total row with the sum of every stacked segment, Other included."

**What to do:** Fix it in the PR: add Other to the Total, ...

<img width="1050" alt="finding-02" src="https://<prototype>/qa/ctg-12/img/qa1/2.jpg" />

**Problem: Total leaves out Other**
1. Other is 98 in Jun.
2. Total is 2,086, the sum without Other, ...

**Expected: Total includes Other**
1. Total is 2,184. ...

---
```

`pm` items get " (needs PM input)" at the end of the heading, `opt` items " (optional)". The user's intro usually links the QA page (`https://<prototype>/qa/<slug>`); remind them of the link.

## Steps in Chrome

1. `tabs_context_mcp`, then open the PR's `/changes` (Files changed) URL in a **new** tab. The user's own tabs may not be in Claude's tab group; don't take them over.
2. Click **Review changes** (or **Submit review**) to open the "Finish your review" popover. Find the textarea with `find` or `read_page`.
3. Set the text with `javascript_tool`. Typing the text breaks on long Markdown and auto-pairs characters; setting the value keeps it exact:

```js
const ta = [...document.querySelectorAll('textarea')].find(t => t.offsetParent && /Leave a comment/i.test(t.placeholder || ''));
const v = /* the contents of comment.md, as a JSON string */;
const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
ta.focus(); set.call(ta, v); ta.dispatchEvent(new Event('input', { bubbles: true }));
ta.setSelectionRange(0, 0); ta.scrollTop = 0;
[ta.value.length, ta.value.slice(0, 60)]
```

   Build `v` with `JSON.stringify(fs.readFileSync('comment.md','utf8'))` in Node and paste the result, so quotes and line breaks are escaped right. Check that the returned length matches the file.
4. Click **Preview** and check every image loaded (`[...document.querySelectorAll('.markdown-body img')].map(i => i.naturalWidth)`: none should be 0). Then click **Write** again.
5. If the popover closes, reopen it: GitHub keeps the draft.
6. Stop. Leave **Comment** selected. Don't click Submit, Approve or Request changes. Tell the user the text is in the new tab, ready for their intro above the first `---`.

Anything unexpected you see in the preview or in Chrome (a form you didn't open, a record you didn't create), report it to the user and leave it alone.
