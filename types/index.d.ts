import type { CSSProperties, ReactElement } from 'react';

export interface Sample {
  x: number;
  y: number;
}

export interface Signal {
  /** Unique series name, shown in the legend. */
  id: string;
  /** Samples sorted by x. */
  values: Sample[];
}

export interface ReactSignalsPlotProps {
  data?: Signal[];
  /** Approximate maximum number of points drawn per series. Default: 100. */
  samplesLimit?: number;
  labels?: { x?: string; y?: string };
  /** Space around the plotting area in pixels. Default: { top: 20, right: 50, bottom: 40, left: 50 }. */
  margin?: { top: number; right: number; bottom: number; left: number };
  /** Style of the container; give it a size, e.g. { width: '100%', height: 400 }. */
  style?: CSSProperties | null;
  /** Enables move and zoom by mouse, wheel and touch. Default: false. */
  interactive?: boolean;
  /** Default: true. */
  showLegend?: boolean;
  /** Left-button drag zooms into the selected area (dragging right to left resets). Default: false. */
  zoomByRect?: boolean;
}

declare function ReactSignalsPlot(props: ReactSignalsPlotProps): ReactElement;

export default ReactSignalsPlot;
