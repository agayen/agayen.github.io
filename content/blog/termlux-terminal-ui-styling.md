---
title: Termlux, a styling system for terminal output
date: 2026-12-03
summary: Termlux is a zero-dependency Node package for terminal output. It goes beyond colouring text with design tokens, components, structured logs, DevOps status lines, big text and small animations. This post shows what it does and where it fits.
tags: [nodejs, cli, open-source, terminal]
---

Most CLIs print plain text, and the ones that look good usually get there by hand. Someone adds a few escape codes, copies a box-drawing routine from another project, and writes a spinner that nobody else on the team can reuse. [Termlux](https://github.com/agayen/termlux) is my attempt to make that work once, in one small package. It is published on [npm](https://www.npmjs.com/package/termlux) as `termlux`.

It is not trying to replace a colour library. Chalk, Picocolors, Colorette and Kleur already do colouring well, and Termlux does not pretend otherwise. It adds the layer above colour: named design tokens, ready-made components, logs that know what a job or a GPU is, and a few visual effects. It has no dependencies, works on Node 18 and later, and ships its own TypeScript types.

## Install and a first line

```bash
npm install termlux
```

The package is an ES module, so `import` is the normal way to use it:

```js
import { term, log, success, logger } from 'termlux';

console.log(
  term('Deploy Complete')
    .green()
    .bold()
    .rounded()
    .padding(1)
    .render()
);

log.info('Starting');
log.step('Allocating GPU');
log.success('GPU Allocated');

logger.job('job-123').running();
console.log(success('Model deployed'));
```

`term()` works like a small styling chain. You describe the look, then call `.render()` to get a string. Nothing is printed until you print it.

## Design tokens instead of hard-coded colours

Colour names like `red` and `green` are fine for a one-off message. They become a problem when a tool has many messages and the colours need to change together. Termlux lets you define semantic names once:

```js
import { createTheme } from 'termlux';

const theme = createTheme({
  success: '#22c55e',
  danger:  '#ef4444',
  warning: '#f59e0b',
  primary: '#3b82f6',
});

console.log(theme.success('Job completed'));
console.log(theme.danger('Job failed'));

const dark = theme.extend({ muted: '#6b7280' });
```

The rest of the code says `danger` instead of `#ef4444`. If the palette changes, one object changes. `theme.extend()` makes a copy with extra names, so a team can share a base theme and add its own.

## Components

Four components cover most status messages: `success()`, `error()`, `warning()` and `info()`. Each adds an icon and a colour. `card()` lays out a title and a set of fields in a box:

```js
import { card } from 'termlux';

console.log(card({
  title: 'Inference Job',
  status: 'Running',
  replicas: 3,
}));
```

```text
┌ Inference Job ─────┐
│ Status   : Running │
│ Replicas : 3       │
└────────────────────┘
```

A card takes a `border` style and a `theme`, so it can match the rest of the output.

## Structured logs

The `log` object prefixes each line with a time and an icon:

```text
21:04:46 ℹ Starting
21:04:46 → Allocating GPU
21:04:46 ✓ GPU Allocated
```

### Nested tasks

For a multi-step action, `log.task()` groups the steps under one heading and closes it with a result:

```js
const task = log.task('Deploy Model');
task.step('Pull Image');
task.success();
```

```text
21:04:46 ▶ Deploy Model
  21:04:46 → Pull Image
21:04:46 ✓ Deploy Model
```

### Writing without printing

If you want the text without printing it, `createLog({ write: false, timestamps: false })` returns a logger whose calls give back strings. That is useful in tests, or when the output goes to a file instead of the terminal.

## DevOps status lines

Infrastructure tools print the same few things over and over: a job is running, a replica failed, a GPU was allocated. `logger` has a method for each of those, keyed by the kind of resource:

```js
import { logger } from 'termlux';

logger.job('job-123').running();
logger.replica('replica-2').failed();
logger.gpu('GPU-0').allocated();
logger.pod('pod-abc').pending();
```

```text
🚀 job-123 RUNNING
🔁 replica-2 FAILED
🎮 GPU-0 ALLOCATED
📦 pod-abc PENDING
```

### Writing a status line

Calling a status method writes the line straight away, so you do not need to wrap it in `console.log`. Wrapping it would print the line twice. The available statuses are `running`, `pending`, `failed`, `succeeded`, `allocated`, `released`, `scaling` and `terminated`. The result is that a long deployment reads like a status board rather than a stream of text.

## Big text and animation

### Block letters

For a splash screen or a deploy banner, `bigText()` draws block letters, and `bigTextSolid()` uses thicker blocks for better readability:

```js
import { bigText, bigTextSolid } from 'termlux';

console.log(bigTextSolid('TERMLUX', { color: '#22c55e' }));
console.log(bigText('OK', { solid: true, color: 'cyan' }));
```

### Motion effects

The `ui` namespace holds the motion effects: `ui.rainbow()` for gradient text, `ui.typewriter()` for a line that appears one character at a time, and `ui.spinner()` for a spinner with a gradient colour. These are the bits that make a tool feel alive while it waits. Keep them out of CI logs, where the escape codes and timing only add noise.

## Where it fits

Termlux is aimed at the tools that sit between a person and a system: deployment CLIs, inference and ML job runners, Kubernetes operators, CI output and developer tooling. It is a poor fit for a full interactive interface with panels, focus and input handling. That is a job for a TUI framework.

It is also a good fit for small tools that should not pull in a large dependency tree. It has no runtime dependencies, so adding it adds no transitive packages. The README's comparison table lists Ink as the React-based option for terminal interfaces; Ink brings React with it.

## How it compares

### Feature table

The table compares what each library covers, using the latest versions on npm at the time of writing. Termlux covers more of the output side, and it has no runtime dependencies. It does not cover interactive interfaces, where Ink is the stronger choice.

| | Chalk 6 | Picocolors 1.1 | Ink 8 | Termlux 1.1 |
|---|---|---|---|---|
| Main job | Colouring text | Colouring text, very small | Interactive apps, built in React | Styled output for scripts and tools |
| Coloured text | Yes | Yes | Yes | Yes |
| Design tokens (named theme colours) | No | No | No | Yes |
| Ready-made success, error, warning and info messages | No | No | No | Yes |
| Boxes and cards | No | No | Yes, built in React | Yes |
| Structured logs with timestamps and nested tasks | No | No | No | Yes |
| DevOps status lines (job, GPU, pod) | No | No | No | Yes |
| Block-letter banners | No | No | No | Yes |
| Gradient text, typewriter and spinner | No | No | Not built in | Yes |
| Interactive panels, focus and input | No | No | Yes | No |
| Runtime dependencies | None | None | 23 direct packages, plus React | None |

### Which one to use

If you only need coloured text, a colour library is the simpler choice. If you are building an interactive application, use a TUI framework. Termlux fits in the gap between them: it gives you a shared look and set of status messages for output that is read, not used interactively.

## Licence and attribution

Termlux is released under the BSD 3-Clause licence. You can use it in commercial work, change it and redistribute it. The licence asks that you keep the copyright notice and the licence text in your source distribution. The project also asks for a credit in your README or in a `--about` output, which is a fair request for a library you rely on. If you build something with it, a line such as "This project uses Termlux, https://github.com/agayen/termlux" is enough.

## Trying it

To see every feature in one run, clone the repository and run its demo script. The demo is not included in the npm package, so it does not run from an installed copy:

```bash
git clone https://github.com/agayen/termlux
cd termlux
npm run demo
```

Read the demo, then copy the parts you need into your own tool. The source is on [GitHub](https://github.com/agayen/termlux), and issues and pull requests are welcome.

For the toolchain behind this site, see [how this site is built](/blog/building-this-site). For another practical post, see [useful git commands](/blog/useful-git-commands).
