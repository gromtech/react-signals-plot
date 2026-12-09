import { useEffect, useLayoutEffect, useRef, useState } from 'react';

const MAX_TOUCH_POINTERS = 2;
const WHEEL_LINE_HEIGHT = 16;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

/** Converts client coordinates to [0, 1] coordinates within the element, Y pointing up. */
function normalize(element, clientX, clientY) {
  const { left, top, width, height } = element.getBoundingClientRect();
  const x = clamp(clientX - left, 0, width);
  const y = clamp(clientY - top, 0, height);
  return {
    x: width > 0 ? x / width : 0,
    y: height > 0 ? (height - y) / height : 0,
  };
}

function getRect(first, current) {
  if (!first || !current) {
    return null;
  }
  return {
    // Dragging right to left resets the zoom.
    backward: first.x >= current.x,
    minX: Math.min(first.x, current.x),
    maxX: Math.max(first.x, current.x),
    minY: Math.min(first.y, current.y),
    maxY: Math.max(first.y, current.y),
  };
}

/**
 * Transparent overlay that turns pointer input into moves and zooms, in coordinates relative to
 * the panel: mouse drag or one finger moves, the wheel or two fingers zoom. With zoomByRect, a
 * left-button drag selects the area to zoom into, and the other buttons move.
 */
function TouchablePanel({ style = null, onMove = null, onZoom = null, zoomByRect = false }) {
  const containerRef = useRef(null);
  const onZoomRef = useRef(onZoom);
  // Mouse drag that moves the chart: { pointerId, last }.
  const panRef = useRef(null);
  // Touch and pen pointers: pointerId -> last coordinates.
  const pointersRef = useRef(new Map());
  // Zoom rectangle being dragged: { pointerId, first, current }.
  const [zoomRect, setZoomRect] = useState(null);

  useLayoutEffect(() => {
    onZoomRef.current = onZoom;
  });

  // React wheel listeners are passive, so the page would scroll: listen natively instead.
  useEffect(() => {
    const element = containerRef.current;
    const handleWheel = (event) => {
      event.preventDefault();
      let delta = event.deltaY;
      if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) {
        delta *= WHEEL_LINE_HEIGHT;
      } else if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) {
        delta *= element.clientHeight;
      }
      if (delta !== 0) {
        onZoomRef.current?.({
          ...normalize(element, event.clientX, event.clientY),
          value: clamp(1 + delta * 0.01, 0.5, 2),
        });
      }
    };
    element.addEventListener('wheel', handleWheel, { passive: false });
    return () => element.removeEventListener('wheel', handleWheel);
  }, []);

  const handlePointerDown = (event) => {
    const element = containerRef.current;
    const point = normalize(element, event.clientX, event.clientY);
    if (event.pointerType === 'mouse') {
      if (panRef.current || zoomRect) {
        return;
      }
      if (zoomByRect && event.button === 0) {
        setZoomRect({ pointerId: event.pointerId, first: point, current: null });
      } else {
        panRef.current = { pointerId: event.pointerId, last: point };
      }
    } else if (pointersRef.current.size < MAX_TOUCH_POINTERS) {
      pointersRef.current.set(event.pointerId, point);
    } else {
      return;
    }
    // Keep receiving the pointer's events when it leaves the panel.
    element.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event) => {
    const point = normalize(containerRef.current, event.clientX, event.clientY);
    const { pointerId } = event;

    if (zoomRect?.pointerId === pointerId) {
      setZoomRect((prev) => prev && { ...prev, current: point });
      return;
    }

    const pan = panRef.current;
    if (pan?.pointerId === pointerId) {
      panRef.current = { pointerId, last: point };
      onMove?.({ x: point.x - pan.last.x, y: point.y - pan.last.y });
      return;
    }

    const pointers = pointersRef.current;
    const previous = pointers.get(pointerId);
    if (!previous) {
      return;
    }
    pointers.set(pointerId, point);
    if (pointers.size === 1) {
      onMove?.({ x: point.x - previous.x, y: point.y - previous.y });
    } else {
      const shifts = [...pointers].map(([id, p]) => {
        const from = id === pointerId ? previous : p;
        return { id, x1: from.x, y1: from.y, x2: p.x, y2: p.y };
      });
      onZoom?.({ shifts });
    }
  };

  // Handles pointerup, pointercancel and lostpointercapture (which also follows pointerup).
  const handlePointerEnd = (event) => {
    const { pointerId } = event;
    if (zoomRect?.pointerId === pointerId) {
      setZoomRect(null);
      const rect = event.type === 'pointerup' ? getRect(zoomRect.first, zoomRect.current) : null;
      if (rect) {
        onZoom?.(rect.backward ? { reset: true } : { rect });
      }
    }
    if (panRef.current?.pointerId === pointerId) {
      panRef.current = null;
    }
    pointersRef.current.delete(pointerId);
  };

  const rect = getRect(zoomRect?.first, zoomRect?.current);

  return (
    <div
      ref={containerRef}
      style={{ touchAction: 'none', userSelect: 'none', ...style }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onLostPointerCapture={handlePointerEnd}
      onContextMenu={(event) => event.preventDefault()}
    >
      {rect && (
        <div
          className="chart-zoom-rect"
          style={{
            position: 'absolute',
            left: `${rect.minX * 100}%`,
            right: `${(1 - rect.maxX) * 100}%`,
            top: `${(1 - rect.maxY) * 100}%`,
            bottom: `${rect.minY * 100}%`,
            border: '1px solid #01579B',
            background: 'rgba(16, 87, 155, 0.3)',
          }}
        />
      )}
    </div>
  );
}

export default TouchablePanel;
