# React Signals Plot

React component for visualizing geophysical data and other large signal series.

The component compresses data on the fly, so it can draw line charts with millions of points.
It is interactive: drag or use one finger to move, and use the mouse wheel or two fingers to zoom.

[Here is an example.](https://gromtech.github.io/react-signals-plot/)

## Install

`npm i react-signals-plot`

Requires React 18 or 19. The package is ESM only and includes TypeScript types.

## Example

```jsx
import ReactSignalsPlot from 'react-signals-plot';

const data = [
  {
    id: 'EX',
    values: [
      { x: 1, y: 5 },
      { x: 2, y: 10 },
      { x: 3, y: 1 },
    ],
  },
  {
    id: 'EY',
    values: [
      { x: 1, y: 2 },
      { x: 2, y: 0 },
      { x: 3, y: 5 },
    ],
  },
];

export default function PlotExample() {
  return (
    <ReactSignalsPlot
      style={{ width: '100%', height: 400 }}
      data={data}
      samplesLimit={300}
      labels={{ x: 'X, seconds', y: 'Y, volts' }}
      interactive
    />
  );
}
```

## Props

| Prop           | Default                                        | Description                                                                              |
| -------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `data`         | `[]`                                           | Series: `{ id, values: [{ x, y }] }`; unique `id`s, values sorted by `x`.                |
| `samplesLimit` | `100`                                          | Approximate maximum number of points drawn per series.                                   |
| `labels`       | `{}`                                           | Axis labels: `{ x, y }`.                                                                 |
| `margin`       | `{ top: 20, right: 50, bottom: 40, left: 50 }` | Space around the plotting area, in pixels; give all four sides.                          |
| `style`        | `null`                                         | Container style. Give the container a size.                                              |
| `interactive`  | `false`                                        | Enables move and zoom.                                                                   |
| `showLegend`   | `true`                                         | Shows the legend; click an item to hide or show its series.                              |
| `zoomByRect`   | `false`                                        | Left-drag selects an area to zoom into, a right-to-left drag resets; other buttons move. |

## Upgrading from 0.1.x

Version 1.0.0 has breaking changes:

- React 18 or 19 is required.
- The package is ESM only, and the build moved from `build/` to `dist/`. Import the package by name,
  not by file path.
- PropTypes are gone; use the included TypeScript types instead.
- There are no CSS files: styles are inline. The class names (`legend-container`, `legend-signal`,
  `chart-zoom-rect`, `grid`, ...) are kept.

## Development

Requires Node 26 (see `.nvmrc`).

- `npm ci`: install dependencies
- `npm run dev`: start the demo at http://localhost:9001
- `npm test`, `npm run test:watch`: run unit tests
- `npm run lint`, `npm run format`: lint and format
- `npm run build`: build the component into `dist/`
- `npm run build-example`: build the demo into `example/dist/`
- `npm run check`: lint, format check, tests and build

## How to publish

Releases are published from `master`. `prepublishOnly` runs `npm run check` before every publish.

Pre-release, published under the `next` tag (`npm i react-signals-plot@next`):

1. On the feature or release branch: `npm version 1.1.0-beta.1 -m "<TICKET> Release %s"`, then
   `git push --follow-tags`.
2. Log in with `npm login` and publish with `npm run publish-beta`.

Release, published under the `latest` tag:

1. Set the version: `npm version 1.1.0 -m "<TICKET> Release %s"`, then `git push --follow-tags`.
2. Merge into `develop`, then `develop` into `master`. Use merge commits, not squash, so the
   version tags stay on both branches.
3. On an up-to-date `master`: `npm ci`, then `npm publish`.
4. Point `next` at the release: `npm dist-tag add react-signals-plot@1.1.0 next`.
