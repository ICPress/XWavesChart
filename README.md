<!-- markdownlint-disable no-inline-html first-line-h1 -->
<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="branding/xwaves-dark.png">
    <img src="branding/xwaves-light.png" alt="XWaves" width="480">
  </picture>

# XWaves Chart

  **Financial charting library with ICPress dark terminal styling, native WebGL2/Canvas rendering, drawing tools and extensible chart workspaces.**

  [ICPress](https://icpress.org/) · [Quick start](#quick-start) · [Changelog](CHANGELOG.md) · [Upstream source](https://github.com/LuxAlgo/Vela)
</div>
<!-- markdownlint-enable no-inline-html -->

Independent fork of [the upstream LuxAlgo project](https://github.com/LuxAlgo/Vela) (supplied version `0.10.19`). Not affiliated with or endorsed by LuxAlgo or TradingView. Existing API identifiers are retained for source compatibility; upstream npm package names are **local compatibility identifiers only**, not XWaves releases. Do not publish these archives under the upstream package names. See [FORK-CHANGES.md](FORK-CHANGES.md) for the changes and local setup.


XWaves Chart renders interactive financial charts with its own native renderer (WebGL2, with a
canvas2d fallback) and keeps the chart itself headless: drive it entirely from code, or
drop in the workspace for a complete chart app in one call. Every layer (data providers,
scripting engines, renderers) plugs in behind a public port and can be swapped without
touching the rest.

## What's in the box

The architecture is inherited from upstream Vela; the package entry points below retain their original names for compatibility.

- **`@luxalgo/vela`**: the headless chart. Data model, engines, drawings, providers,
  native renderer.
- **`@luxalgo/vela/workspace`**: the full chart app. One chart or a grid of them under
  one shared topbar (symbol / timeframe / style / indicators), status line, symbol
  watermark, bottom bar (ranges, clock, timezone), object tree, keyboard-first UX
  (type a letter or `0` for symbol search, a digit 1–9 for timeframe entry, `?` for the shortcuts
  panel), named cells, sync groups, and one persisted state document.
- **`@luxalgo/vela/ui`**: the component kit the app is built on, re-exported from its own
  package, [`@luxalgo/vela-ui`](packages/vela-ui/README.md), which works without the chart:
  design tokens and one typed theme config, overlay chrome ([Zag.js](https://zagjs.com)
  menus, dialogs, drawers, tooltips), form primitives and data components. Next to it, the
  `KeymapManager`. Upgrading from 0.9? See [Upgrading](docs/user/upgrading.md).
- **`@luxalgo/vela/plugin`**: the extension SDK. Chart types, renderer layers, native
  indicators.
- **`@luxalgo/vela/providers/*`**: data providers (Binance, Coinbase, Hyperliquid),
  ready to register. Or supply your own bars and stay fully offline.

## Installing

```bash
npm ci
npm run build
```

## Quick start

The fastest path is the workspace, a complete chart app in one call:

```ts
import { VelaWorkspace } from '@luxalgo/vela/workspace';
import { BinanceProvider } from '@luxalgo/vela/providers/binance';

const chart = new VelaWorkspace('#chart', {
    layout: false, // one chart; '2h' | '4' | '8' | … for a multi-chart grid
    symbol: 'BTCUSDT',
    timeframe: '60',
    live: true,
    theme: 'dark',
    providers: { binance: () => new BinanceProvider() },
    persist: true, // restore market, style, timezone, drawings and indicators from localStorage
});
```

Prefer full control? Use the headless core directly:

```ts
import { Vela } from '@luxalgo/vela';
import { BinanceProvider } from '@luxalgo/vela/providers/binance';

const chart = new Vela('#chart', { symbol: 'binance:BTCUSDT', timeframe: '60', live: true });
chart.data.registerProvider('binance', new BinanceProvider());
await chart.ready();
```

No provider, no network? Pass your own bars via the `data` option. See the
[quickstart](docs/user/quickstart.md).

### Browser bundle

The package also ships self-contained browser builds for script-tag usage:
`dist/vela.global.js` (readable, development) and `dist/vela.global.min.js` (minified,
production). Either file attaches the library's public API, including the bundled
providers, to `window.Vela`.

## Indicators

XWaves Chart ships **70+** built-in studies — moving averages, bands and channels, momentum
oscillators, trend and volatility measures, volume studies, and price-anchored
overlays such as VWAP, SuperTrend, and Pivot Points. They compute from the chart's
own bars (no scripting engine), and each one gets a legend row, a settings dialog,
and persistence across reloads. Volume and the visible-range volume profile sit
alongside them.

Custom scripts still run through pluggable engines. XWaves Chart **ships none**: install the
addon for the language you want, or write one against the public `ScriptingEngine` port.
Use the sibling `XWaveScripting` adapter (upstream `@luxalgo/vela-pinets` API), which is **AGPL-3.0-only** because it integrates PineTS. XWaves Chart itself stays Apache-2.0 and carries no Pine code. See [local setup](FORK-CHANGES.md) before importing the adapter:

```ts
import { PineEngine } from '@luxalgo/vela-pinets';

chart.registerEngine('pine', new PineEngine());
chart.addIndicator(`//@version=6
indicator("EMA 20", overlay=true)
plot(ta.ema(close, 20), color=color.orange, linewidth=2)`);
```

Host tooling can execute-and-inject safely with `chart.runIndicator(source)` (structured
errors, no dead legend rows) and read a running script's state, including its **return
value**, via `handle.context()` (read-only snapshots, worker-safe). See the
[API reference](docs/user/api-reference.md#capturing-what-a-script-computes), and
[Scripting engines](docs/user/scripting-engines.md) for the addon and for writing your own.

The workspace takes an **indicator manifest**: inline JSON, a URL returning it, or an
async loader (`() => Promise<manifest>`):

```ts
new VelaWorkspace('#chart', {
    // …
    engines: { pine: () => new PineEngine() },
    indicators: '/indicators.json', // or an inline [{ name, script | url, language?, enabled? }]
});
```

## Extending (plugin SDK)

Custom chart types and canvas layers register through the public SDK, no fork needed:

```ts
import { registerChartType, registerRendererLayer } from '@luxalgo/vela/plugin';

// A new price style: bar transform + optional per-bar data engine + ticker modifier.
registerChartType({
    id: 'renko-like',
    label: 'Renko-like',
    barTransform: { full: (bars) => transformAll(bars), next: (bar) => transformOne(bar) },
});

// A custom canvas layer, painted every frame with the chart (its id = its data channel).
registerRendererLayer({
    id: 'renko-like',
    placement: 'above-data',
    create: () => ({ mount(canvas) {/* keep it */}, render({ bars, data, coords, scale, bounds }) {/* paint */} }),
});
```

A registered chart type automatically appears in the workspace's style dropdown, and a
chart type's `dataEngine` pushes to its layer's channel with zero extra wiring. See
[docs/contributing/plugin-sdk.md](docs/contributing/plugin-sdk.md).

## Documentation

Full documentation lives in [docs/](docs/index.md): user guides ([quickstart](docs/user/quickstart.md),
[the workspace](docs/user/workspace.md), [options](docs/user/options.md), [API reference](docs/user/api-reference.md)),
[architecture](docs/architecture/overview.md), and [contributing](docs/contributing/setup.md) guides
including the [plugin SDK](docs/contributing/plugin-sdk.md).

## For coding agents

The package carries what a coding agent needs, versioned with the code: the docs, an
[`llms.txt`](llms.txt) index, and agent skills ([building charts](skills/building-vela-charts/SKILL.md),
[data providers](skills/using-vela-data-providers/SKILL.md),
[indicators and engines](skills/adding-vela-indicators/SKILL.md),
[drawing tools](skills/using-vela-drawing-tools/SKILL.md),
[extending with plugins](skills/extending-vela-with-plugins/SKILL.md),
[upgrading](skills/upgrading-vela/SKILL.md), plus the UI kit's three on using, theming and
writing components). Give them to your agent with:

```bash
npx skills add LuxAlgo/Vela          # from this repository
npx skills experimental_sync         # or: link the ones shipped in node_modules
```

## Development

```bash
npm install
npm run playground   # vite playground on http://localhost:5190
npm test             # vitest
npm run build        # tsup → dist/
```

## License and attribution

XWaves Chart retains the upstream **Apache License 2.0** ([LICENSE](LICENSE)) and original [NOTICE](NOTICE). The independent XWaveScripting adapter and PineTS runtime are AGPL-3.0-only; the combined application must meet applicable AGPL obligations.

The default chart shows the transparent ICPress header logo (50 CSS px high), a transparent XWaves wordmark (25 CSS px high) on the right, and a permanently visible **Charting by Vela** link to [velacharts.dev](https://velacharts.dev). This replaces the original Vela logomark while retaining equivalent attribution as required by NOTICE. If a host disables or replaces this overlay, it must provide equivalent visible Vela attribution on every chart page or screen. Preserve LICENSE and NOTICE in distributions. The logo assets are separate branding; see [branding/README.md](branding/README.md).

[homepage]: https://velacharts.dev


[license-img]: https://img.shields.io/badge/license-Apache--2.0-blue.svg
[license-link]: LICENSE
