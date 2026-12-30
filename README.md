# paper-gauge

A single-line progress bar and activity spinner for Paper CLI programs, adapted from [npm/gauge](https://github.com/npm/gauge). Requires Paper 0.3.0 and targets Linux x64 with glibc and Windows x64 with UCRT.

## Try it

Run the demo from an interactive terminal. The checkout uses the terminal helpers from `@utils/cli` 0.3.0, available from its GitHub repository.

```sh
git clone https://github.com/nedobylskiy/paper-gauge
cd paper-gauge
git clone https://github.com/Paperclip-lang/utils-cli paper_modules/@utils/cli
paper run examples/download.paper
```

## Use it in a project

Clone both packages into your project's `paper_modules` directory.

```sh
git clone https://github.com/nedobylskiy/paper-gauge paper_modules/paper-gauge
git clone https://github.com/Paperclip-lang/utils-cli paper_modules/@utils/cli
```

```typescript
import { Gauge } from "paper-gauge";

function main(): void {
    const gauge = new Gauge();
    gauge.show("Downloading", 0.0);
    gauge.pulse("package.tar");
    gauge.show("Downloading", 0.5);
    gauge.refresh();
    gauge.finish();
}
```

| Method | Behavior |
| --- | --- |
| `show(section[, completed])` | Shows the gauge or updates its label and progress. Progress ranges from 0 to 1 and is clamped. Omitted progress keeps its previous value. |
| `show(section, subsection, completed)` | Updates both labels and progress together. Use an empty subsection to clear it. |
| `pulse([subsection])` | Advances the spinner on a visible gauge. An optional subsection replaces the current one. |
| `hide()` | Clears the line. A visible gauge also clears on normal scope exit. |
| `finish()` | Writes the current label at 100% and leaves a newline. |
| `enable()` / `disable()` / `isEnabled()` | Controls output. Disabled gauges ignore updates. Calling `enable()` explicitly can activate output to redirected stdout. |
| `setWidth(cells)` | Sets the maximum gauge width. Leave one column free to avoid terminal wrapping. The default comes from `COLUMNS` minus one, or 79 cells when unavailable. |
| `setUnicode(enabled)` | Switches between ASCII and Unicode bar glyphs. Use Unicode with a UTF-8 terminal. |
| `setUpdateInterval(milliseconds)` / `refresh()` | Sets the minimum delay between ordinary redraws, 50 ms by default. Updates are driven by calls. Use `refresh()` to draw the latest state immediately. |

The gauge uses stdout and is enabled automatically for terminal output. Use one active gauge per terminal line. Call `hide()` before printing other output, then call `show()` to resume. After resizing a terminal, call `setWidth()` with the new available width.

For custom sinks or plain-text snapshots, import `renderGauge` from `paper-gauge/render`. It takes `section, subsection, completed, frame, width, unicode` and returns a single line without terminal control sequences. Labels are clipped at UTF-8 character boundaries and reserve two cells per non-ASCII character.

Use `node --test tests/gauge.test.mjs` to run the regression tests. Set `PAPER_CLI` to the compiler executable or to `bin/paper.mjs` if `paper` is unavailable on PATH.
