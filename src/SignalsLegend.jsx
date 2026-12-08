const containerStyle = {
  position: 'absolute',
  width: '100%',
  bottom: 5,
  display: 'flex',
  flexDirection: 'row',
  justifyContent: 'center',
};

const itemStyle = {
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  cursor: 'pointer',
  background: 'none',
  border: 'none',
  padding: 0,
  font: 'inherit',
};

const colorStyle = {
  height: 12,
  width: 12,
  marginLeft: 5,
  marginRight: 5,
};

/** Legend with one toggle button per signal. */
function SignalsLegend({ style = null, signals = [], onItemClick = null }) {
  return (
    <div style={{ ...containerStyle, ...style }} className="legend-container">
      {signals.map((signal) => {
        const color = signal.visible ? signal.color : 'lightgray';
        return (
          <button
            type="button"
            className="legend-signal"
            key={`${signal.name}/${signal.color}`}
            style={itemStyle}
            aria-pressed={signal.visible}
            onClick={() => onItemClick?.(signal)}
          >
            <span className="legend-signal-color" style={{ ...colorStyle, background: color }} />
            <span className="legend-signal-text" style={{ color }}>
              {signal.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default SignalsLegend;
