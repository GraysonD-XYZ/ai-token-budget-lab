# AI Token Budget Lab

> A deterministic, browser-local teaching lab showing how AI working room gets consumed by instructions, source text, examples, tool output, and answer space.

**Live:** [graysond.xyz/labs/ai-token-budget-lab/](https://graysond.xyz/labs/ai-token-budget-lab/)

This is the source module behind the live lab. It is deterministic and local: it does not call an AI API, use a key, or send any entered text out of the browser.

## What's here
- `token-budget-model.js` — pure estimation model (no DOM); the math for input tokens, answer room, cost, latency, and repeated-use scaling
- `app.js` — wires the model to the live lab's controls and dashboard
- `token-budget-model.test.mjs` — unit tests for the model

## How it works
The logic is split so the model is testable on its own: `token-budget-model.js` takes scenario inputs and returns the budget breakdown; `app.js` only handles inputs and rendering. The module is designed to run embedded in its page on graysond.xyz rather than as a standalone deploy.

## Run the tests
```bash
node token-budget-model.test.mjs
```

## License
Source-available, **not** open source. See [LICENSE.md](LICENSE.md) and [NOTICE.md](NOTICE.md): published for review, learning, and citation — not for copying, redistribution, or commercial/production use without written permission.
