import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import ReactSignalsPlot from '../src/ReactSignalsPlot.jsx';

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

beforeAll(() => {
  // jsdom has no layout: give elements a size and report it like a real ResizeObserver.
  Object.defineProperty(HTMLElement.prototype, 'clientWidth', { configurable: true, value: 600 });
  Object.defineProperty(HTMLElement.prototype, 'clientHeight', { configurable: true, value: 400 });
  globalThis.ResizeObserver = class {
    constructor(callback) {
      this.callback = callback;
    }
    observe() {
      this.callback([]);
    }
    disconnect() {}
  };
});

afterEach(cleanup);

const paths = (container) => [...container.querySelectorAll('path.line')];

describe('ReactSignalsPlot', () => {
  it('should draw one line per series with axis labels', () => {
    const { container } = render(<ReactSignalsPlot data={data} labels={{ x: 'T, s', y: 'V' }} />);
    expect(container.querySelector('svg').getAttribute('width')).toBe('600');
    expect(paths(container)).toHaveLength(2);
    paths(container).forEach((path) => expect(path.getAttribute('d')).toMatch(/^M/));
    expect(container.textContent).toContain('T, s');
  });

  it('should hide and show a series from the legend', () => {
    const { container } = render(<ReactSignalsPlot data={data} />);
    const button = screen.getByRole('button', { name: 'EX' });
    expect(button.getAttribute('aria-pressed')).toBe('true');

    act(() => fireEvent.click(button));
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(paths(container)[0].getAttribute('d')).toBeNull();

    act(() => fireEvent.click(button));
    expect(paths(container)[0].getAttribute('d')).toMatch(/^M/);
  });

  it('should update labels when props change', () => {
    const { container, rerender } = render(<ReactSignalsPlot data={data} labels={{ x: 'A' }} />);
    rerender(<ReactSignalsPlot data={data} labels={{ x: 'B' }} />);
    expect(container.textContent).toContain('B');
    expect(container.textContent).not.toContain('A');
  });

  it('should clip the lines to the plot area, with a unique clip per chart', () => {
    const { container } = render(
      <>
        <ReactSignalsPlot data={data} />
        <ReactSignalsPlot data={data} />
      </>,
    );
    const margin = { top: 20, right: 50, bottom: 40, left: 50 };
    const clipIds = [...container.querySelectorAll('svg')].map((svg) => {
      const rect = svg.querySelector('clipPath rect');
      expect(rect.getAttribute('width')).toBe(String(600 - margin.left - margin.right));
      expect(rect.getAttribute('height')).toBe(String(400 - margin.top - margin.bottom));
      const clipId = rect.parentElement.getAttribute('id');
      expect(clipId).toMatch(/^[\w-]+$/);
      svg.querySelectorAll('path.line').forEach((path) => {
        expect(path.closest('[clip-path]').getAttribute('clip-path')).toBe(`url(#${clipId})`);
      });
      // Axes stay outside the clip.
      expect(svg.querySelector('.axis').closest('[clip-path]')).toBeNull();
      return clipId;
    });
    expect(new Set(clipIds).size).toBe(2);
  });

  it('should render no lines without data', () => {
    const { container } = render(<ReactSignalsPlot />);
    expect(paths(container)).toHaveLength(0);
  });
});
