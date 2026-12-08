# React Signals Plot

React component for visualizing geophysical data and other large signal series.

The component compresses data on the fly, so it can draw line charts with millions of points.
It is interactive: drag or use one finger to move, and use the mouse wheel or two fingers to zoom.

[Here is an example.](https://gromtech.github.io/react-signals-plot/)

## Install

`npm i react-signals-plot`

Requires React 18 or 19. The package is ESM only.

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

| Prop           | Default                                        | Description                                                          |
| -------------- | ---------------------------------------------- | -------------------------------------------------------------------- |
| `data`         | `[]`                                           | Series: `{ id, values: [{ x, y }] }`, values sorted by `x`.          |
| `samplesLimit` | `100`                                          | Approximate maximum number of points drawn per series.               |
| `labels`       | `{}`                                           | Axis labels: `{ x, y }`.                                             |
| `margin`       | `{ top: 20, right: 50, bottom: 40, left: 50 }` | Space around the plotting area, in pixels.                           |
| `style`        | `null`                                         | Container style. Give the container a size.                          |
| `interactive`  | `false`                                        | Enables move and zoom.                                               |
| `showLegend`   | `true`                                         | Shows the legend; click an item to hide or show its series.          |
| `zoomByRect`   | `false`                                        | Left-drag selects an area to zoom into; a right-to-left drag resets. |

## Scripts

- `npm run dev`: start the demo at http://localhost:9001
- `npm test`: run unit tests
- `npm run lint`, `npm run format`: lint and format
- `npm run build`: build the component into `dist/`
- `npm run check`: all of the above except the demo

## How to publish

1. Log in: `npm login`
2. Set the version in `package.json` (X.X.X-alpha.XX for non-public versions).
3. Publish (`prepublishOnly` runs `npm run check`):
   - `npm run publish-beta`: non-public versions
   - `npm publish`: public versions
