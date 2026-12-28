# Answers

An extension of Office: a question nobody could answer becomes a page everyone finds. A page and a type of card; no service, no database. The questions are cards and the answers are notebook pages: both stay when Answers is removed.

| File | Holds |
| --- | --- |
| `extension.json` | What the extension is: its page, the type *Question*, the fields *Asked by* and *Answer* |
| `page/src/questions.ts` | What a question is, its lists, and what an answer changes. Plain functions |
| `page/src/useQuestions.ts` | The questions, live, and how one is answered and given back |
| `page/src/markdown.ts` | What people write, as the Markdown of a page |
| `page/src/*.vue` | The page, in Vue, on [`office-ext-sdk`](https://www.npmjs.com/package/office-ext-sdk) |
| `apps/ctoup_answers_page/index.html` | The page as Office takes it, which `npm run build` writes |
| `test/browser/` | Two people on one board, in Chromium and WebKit, with a page that stands for Office |

To use it, read [docs/use-it.md](docs/use-it.md).

## Work on it

1. Run `make install`, then `make test`. `make` alone lists every command.
   Check: the tests pass, and `apps/ctoup_answers_page/index.html` is written.
2. Run `make test-browser`.
   Check: it says `passed` for both browsers.
3. Run `make dev OFFICE=<address>`, with the address of a test organization, and select **Allow** in the browser.
   Check: **Answers** is in the menu. Ctrl+C removes it.

> Note: it needs `office-ext` and `office-ext-sdk` 0.2.0 or later, for the permissions `ask` and `pages:create`.

> Note: Office's answer is for the person who asks, from what they may open. The page hears only whether there was one: nothing of it goes on the card, which the whole team reads.

> Note: Office refuses a change that does not say what the value was. The page that stands for Office in the tests does too.

> Note: to give the address once for all: `git config office.address <address>`. Without `make`, as on Windows, `package.json` has the same commands: `npm run dev`.

## Release a version

1. Raise `version` in `extension.json` and `package.json`.
2. Push. Check: **test** is green under **Actions**.
3. Run `make submit OFFICE=<address of your Office>`, and paste the provider's key, or have it in `OFFICE_PROVIDER_KEY`.
   Check: it prints `Submitted:`, and the address where you follow it.

## License

AGPLv3: see [LICENSE](LICENSE). Copyright (C) 2026 CTO UP.
