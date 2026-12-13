# Gurukul

A personal interview-practice site with a Kurukshetra theme. Every page has a **5-minute TLDR** and a **deep dive**.

- **Map:** the home page is a battlefield map. Each camp is one module.
- **Camps:** start here, coding patterns, system design fundamentals, key technologies, design patterns, design problems, and data engineering.
- **Akhara:** coding practice that runs real Python (Pyodide) in the browser against test cases. Hints cost XP. A full catalog links every other problem to LeetCode.
- **Chakravyuha:** timed mock rounds for coding (45 min, 2 problems), system design (45 min with a phase timer and a self-score rubric) and behavioral (3 questions, 3 minutes each).
- **Itihasa:** personal stories and notes, **encrypted** (AES-256-GCM, PBKDF2 600k). Only the ciphertext is in this repo.
- **Game layer:** XP, ranks from Shishya to Maharathi, daily streaks, a daily *sankalpa* (a small goal for the day), and *astras* (badges).

Progress is stored in the browser's localStorage. Use Export/Import on the profile page to back it up or move it to another device.

## Run locally

```bash
npm ci
npm run vendor      # copy the Python runtime, editor and fonts into site/vendor
npm run build       # check every problem's reference solution, then build lessons and catalog
npm run serve       # http://localhost:4173
```

## Tests

```bash
npm run test:unit   # parser, crypto, XP/rank/streak logic
npm run test:e2e    # Playwright: runs Python in a real browser, checks mobile layout, vault, mocks
```

`npm run build` runs every reference solution against every test case through the same harness the browser uses, and fails on any mismatch or broken link. CI runs everything above before deploying to GitHub Pages.

## Adding content

- **A lesson:** add a block to `content/lessons/<module>.md`:
  ```
  @@@ id=my-id | title=My title | hello=/learn/... | problems=two-sum,lru-cache
  ## TLDR
  ...
  ## Deep dive
  ...
  ```
- **A runnable problem:** add a `dict(...)` to a file in `content/problems/`. It needs a statement, a starter, a solution, hints and tests. The build won't pass until the solution passes every test.
- **A catalog entry:** add a line to `content/catalog.tsv`.

## Updating the private vault

The plaintext lives only in `private/`, which is gitignored.

```bash
VAULT_PASSPHRASE='…' npm run unseal   # ciphertext -> private/vault.md
# edit private/vault.md
VAULT_PASSPHRASE='…' npm run seal     # private/vault.md -> site/data/vault.enc.json
```

To change the passphrase, unseal with the old one and seal with the new one.

Optional: add the passphrase as a repository secret named `VAULT_PASSPHRASE` so CI can also test that the vault opens.

## Credits

System design topics follow [Hello Interview](https://www.hellointerview.com/learn/system-design/in-a-hurry/introduction)'s structure, and each page links to theirs. The explanations here are original. Problem statements are paraphrased, and each problem links to LeetCode.
