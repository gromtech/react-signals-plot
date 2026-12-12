# react-signals-plot

React component (JavaScript, no TypeScript) that plots large signal series with d3. Each series is
compressed into levels of detail (min/max per 4-sample block), so only about `samplesLimit` points
per series are drawn for the visible range.

## Commands

Node 26 (`.nvmrc`, read by mise; needs `idiomatic_version_file_enable_tools` to include `node`).

- `npm run check`: lint + Prettier check + tests + library build. Run before committing.
- `npm test` (Vitest, jsdom), `npm run lint` (ESLint flat config), `npm run format` (Prettier).
- `npm run dev`: demo at http://localhost:9001 (add `-- --host` to test touch on a phone).
- `npm run build`: library into `dist/`; `npm run build-example`: demo into `example/dist/`.

## Git

- Base feature branches on `master` and open pull requests into `master`, even though GitHub's
  default branch (`origin/HEAD`) is `develop`.
- Branch name: `fix/<issue>-<short-title>` (e.g. `fix/43-clip-series-to-plot-area`); commit
  message: `#<issue> <summary>`, with the GitHub issue number.

## Layout

- `src/index.js`: package entry. `src/ReactSignalsPlot.jsx` is the main component: it draws the
  SVG imperatively with d3 in a `useLayoutEffect` and holds the zoomed extent in state.
- `src/TouchablePanel.jsx`: Pointer Events overlay that emits `onMove({x, y})` and
  `onZoom({value, x, y} | {shifts} | {rect} | {reset})`, in [0, 1] panel coordinates with Y up.
- `src/zoomers/`: pure functions that turn zoom parameters into a new extent.
- `src/DataSource.js`, `src/lib/`: compression and binary search. These are pure and unit tested.
- `types/index.d.ts`: hand-written public types. Update it when props change.
- `example/`: demo app (MUI), not published.

## Conventions and gotchas

- The package ships ESM only. Dependencies and peers (React 18/19, d3 modules) stay external in
  the build (`vite.config.js`). Add new runtime packages to `dependencies`, not devDependencies.
- No CSS files: styles are inline or SVG attributes, so consumers need no CSS import. Keep the
  existing class names (`legend-container`, `chart-zoom-rect`, `grid`, ...): users may target them.
- Wheel zoom uses a native non-passive listener, because React's `onWheel` cannot `preventDefault`.
- ESLint uses `@eslint-react` + `eslint-plugin-react-hooks` + `eslint-plugin-jsx-a11y-x`, because
  `eslint-plugin-react` and `eslint-plugin-jsx-a11y` do not support ESLint 10.
- jsdom has no layout: component tests stub `clientWidth/clientHeight` and `ResizeObserver`
  (see `test/ReactSignalsPlot.test.jsx`).
