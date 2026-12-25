# Contributing

The most useful thing you can send is a model that went wrong. [Open an issue](https://github.com/qualixar/zoomin/issues/new/choose) with the line you typed, the agent and model, and the `machine.mjs` it made.

## Changing the code

You need Node.js 22 or newer and Chrome, Edge or Chromium. There is nothing to install.

```bash
node --test tests/kit.test.mjs tests/tools.test.mjs
node skills/zoomin/scripts/check.mjs examples/door-lock
```

- Add a test that fails without your change.
- Never make a check pass by loosening a tolerance.
- Keep `skills/zoomin/figure/anatomy/` exactly as its author published it.

## Adding an example

Put it in `examples/<name>/`. `check.mjs` must pass, each source must open, and the simplifications must be listed. Build the general machine, not a brand's product, and use no artwork you do not have the right to share.
