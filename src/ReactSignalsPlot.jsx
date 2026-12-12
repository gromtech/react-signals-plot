import { useCallback, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { axisBottom, axisLeft } from 'd3-axis';
import { scaleLinear } from 'd3-scale';
import { schemeCategory10 } from 'd3-scale-chromatic';
import { select } from 'd3-selection';
import { line as d3Line } from 'd3-shape';
import DataSource from './DataSource.js';
import SignalsLegend from './SignalsLegend.jsx';
import TouchablePanel from './TouchablePanel.jsx';
import DefaultZoomer from './zoomers/DefaultZoomer.js';

const DEFAULT_MARGIN = { top: 20, right: 50, bottom: 40, left: 50 };
const EMPTY_DATA = [];
const EMPTY_LABELS = {};
const zoomer = new DefaultZoomer();

function getColor(index) {
  return schemeCategory10[index % schemeCategory10.length];
}

function prepareData(data, samplesLimit) {
  if (!Array.isArray(data)) {
    return [];
  }
  return data.map((item) => ({ id: item.id, ds: new DataSource(item.values, samplesLimit) }));
}

function getExtent(datasources) {
  let extent = null;
  datasources.forEach(({ ds }) => {
    const lineExtent = ds.getExtent();
    if (!extent) {
      extent = lineExtent;
    } else {
      extent = {
        x: [Math.min(extent.x[0], lineExtent.x[0]), Math.max(extent.x[1], lineExtent.x[1])],
        y: [Math.min(extent.y[0], lineExtent.y[0]), Math.max(extent.y[1], lineExtent.y[1])],
      };
    }
  });
  return extent;
}

/** Tracks the element's client size with a ResizeObserver. */
function useElementSize(ref) {
  const [size, setSize] = useState({ width: 0, height: 0 });

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) {
      return undefined;
    }
    const update = () => {
      const { clientWidth: width, clientHeight: height } = element;
      setSize((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height },
      );
    };
    if (typeof ResizeObserver === 'undefined') {
      update();
      return undefined;
    }
    // The observer reports the initial size right after observe(), before the next paint.
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);

  return size;
}

function drawAxes(g, x, y, width, height, labels) {
  const styleGrid = (axis) =>
    axis
      .selectAll('.tick line')
      .attr('stroke', 'lightgrey')
      .attr('stroke-opacity', 0.7)
      .attr('shape-rendering', 'crispEdges');

  g.append('g')
    .attr('class', 'axis axis--x grid')
    .attr('transform', `translate(0,${height})`)
    .call(axisBottom(x).tickSize(-height))
    .call(styleGrid)
    .append('text')
    .style('text-anchor', 'end')
    .attr('x', width - 5)
    .attr('dy', '-0.5em')
    .attr('fill', '#000')
    .text(labels.x);

  g.append('g')
    .attr('class', 'axis axis--y grid')
    .call(axisLeft(y).tickSize(-width))
    .call(styleGrid)
    .append('text')
    .attr('transform', 'rotate(-90)')
    .attr('y', 5)
    .attr('x', -5)
    .attr('dy', '0.71em')
    .attr('fill', '#000')
    .text(labels.y);
}

/**
 * Line chart for large signal series. Each series is compressed into levels of detail, so
 * only about `samplesLimit` points per series are drawn for the visible range.
 */
function ReactSignalsPlot({
  data = EMPTY_DATA,
  samplesLimit = 100,
  labels = EMPTY_LABELS,
  margin = DEFAULT_MARGIN,
  style = null,
  interactive = false,
  showLegend = true,
  zoomByRect = false,
}) {
  const containerRef = useRef(null);
  const svgRef = useRef(null);
  const { width, height } = useElementSize(containerRef);
  // useId() returns ':r0:' (React 18 to 19.0), '«r0»' (19.1) or '_r_0_' (19.2+): keep only
  // characters that are safe inside url(#...).
  const clipId = `signals-plot-clip-${useId().replace(/[^\w-]/g, '')}`;

  const datasources = useMemo(() => prepareData(data, samplesLimit), [data, samplesLimit]);
  const defaultExtent = useMemo(() => getExtent(datasources), [datasources]);

  // The zoomed extent belongs to the data it was made for: new data resets it to the
  // default extent, while a new samplesLimit keeps it.
  const [view, setView] = useState({ data, extent: null });
  const extent = (view.data === data && view.extent) || defaultExtent;
  const updateExtent = useCallback(
    (transform) => {
      setView((prev) => {
        const current = (prev.data === data && prev.extent) || defaultExtent;
        if (!current) {
          return prev;
        }
        return { data, extent: transform(current) };
      });
    },
    [data, defaultExtent],
  );

  const [hiddenSignals, setHiddenSignals] = useState(() => new Set());
  const legend = useMemo(
    () =>
      datasources.map((series, index) => ({
        name: series.id,
        color: getColor(index),
        visible: !hiddenSignals.has(series.id),
      })),
    [datasources, hiddenSignals],
  );

  const handleLegendItemClick = useCallback((item) => {
    setHiddenSignals((prev) => {
      const next = new Set(prev);
      if (next.has(item.name)) {
        next.delete(item.name);
      } else {
        next.add(item.name);
      }
      return next;
    });
  }, []);

  const handleMove = useCallback(
    (shift) => {
      updateExtent((current) => {
        const dx = (current.x[1] - current.x[0]) * shift.x;
        const dy = (current.y[1] - current.y[0]) * shift.y;
        return {
          x: [current.x[0] - dx, current.x[1] - dx],
          y: [current.y[0] - dy, current.y[1] - dy],
        };
      });
    },
    [updateExtent],
  );

  const handleZoom = useCallback(
    (params) => {
      if (params.reset) {
        setView({ data, extent: null });
      } else {
        updateExtent((current) => zoomer.getExtent(current, params));
      }
    },
    [data, updateExtent],
  );

  useLayoutEffect(() => {
    const svgNode = svgRef.current;
    if (!svgNode) {
      return;
    }
    const svg = select(svgNode);
    svg.selectAll('*').remove();
    if (!extent) {
      return;
    }

    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;
    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);
    const x = scaleLinear().domain(extent.x).range([0, innerWidth]);
    const y = scaleLinear().domain(extent.y).range([innerHeight, 0]);

    drawAxes(g, x, y, innerWidth, innerHeight, labels);

    // Clip the series to the plot area: getData() returns a sample beyond each edge of the
    // visible range, and a zoomed Y range can cut through the lines.
    g.append('defs')
      .append('clipPath')
      .attr('id', clipId)
      .append('rect')
      .attr('width', Math.max(innerWidth, 0))
      .attr('height', Math.max(innerHeight, 0));

    const line = d3Line()
      .x((d) => x(d.x))
      .y((d) => y(d.y));
    g.append('g')
      .attr('class', 'series-container')
      .attr('clip-path', `url(#${clipId})`)
      .selectAll('.series')
      .data(datasources)
      .join('g')
      .attr('class', 'series')
      .append('path')
      .attr('class', 'line')
      .attr('fill', 'none')
      .attr('stroke-width', '0.1em')
      .attr('d', (d) =>
        hiddenSignals.has(d.id) ? null : line(d.ds.getData(extent.x[0], extent.x[1])),
      )
      .style('stroke', (d, index) => getColor(index));
  }, [width, height, extent, datasources, hiddenSignals, labels, margin, clipId]);

  const panelStyle = {
    position: 'absolute',
    top: margin.top,
    right: margin.right,
    bottom: margin.bottom,
    left: margin.left,
  };

  return (
    <div ref={containerRef} style={{ position: 'relative', ...style }}>
      {width > 0 && height > 0 && <svg ref={svgRef} width={width} height={height} />}
      {interactive && (
        <TouchablePanel
          style={panelStyle}
          zoomByRect={zoomByRect}
          onMove={handleMove}
          onZoom={handleZoom}
        />
      )}
      {showLegend && <SignalsLegend signals={legend} onItemClick={handleLegendItemClick} />}
    </div>
  );
}

export default ReactSignalsPlot;
