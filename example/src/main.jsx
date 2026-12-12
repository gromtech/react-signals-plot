import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  AppBar,
  Checkbox,
  CssBaseline,
  Drawer,
  FormControl,
  FormControlLabel,
  FormGroup,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Toolbar,
  Typography,
} from '@mui/material';
import { blue } from '@mui/material/colors';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import GitHubIcon from '@mui/icons-material/GitHub';
import MenuIcon from '@mui/icons-material/Menu';
import ReactSignalsPlot from '../../src/index.js';
import packageJson from '../../package.json';
import sinSeries from '../series/sin.js';

const theme = createTheme({
  palette: {
    primary: { main: blue[500], dark: blue[700] },
  },
});

const DATA_SIZES = [1000, 10000, 100000, 1000000];
const SAMPLES_LIMITS = [100, 500, 1000, 2000];
const OTHER_LABELS = { x: 'X', y: 'Y' };
const CURRENT_YEAR = new Date().getFullYear();

function NumberSelect({ id, label, value, options, disabled, onChange }) {
  return (
    <FormControl fullWidth margin="normal" disabled={disabled}>
      <InputLabel id={id}>{label}</InputLabel>
      <Select
        labelId={id}
        label={label}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      >
        {options.map((option) => (
          <MenuItem key={option} value={option}>
            {option}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}

function App() {
  const [size, setSize] = useState(10000);
  const [series, setSeries] = useState(() => sinSeries(10000));
  const [samplesLimit, setSamplesLimit] = useState(100);
  const [settingsUpdating, setSettingsUpdating] = useState(false);
  const [zoomByRect, setZoomByRect] = useState(false);
  const [useOtherLabels, setUseOtherLabels] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const resizeData = (newSize) => {
    setSize(newSize);
    setSettingsUpdating(true);
    // Let the disabled controls render before generating a large series.
    setTimeout(() => {
      setSeries(sinSeries(newSize));
      setSettingsUpdating(false);
    });
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <div style={{ width: '100%', height: '100%', overflow: 'hidden' }}>
        <AppBar position="static">
          <Toolbar>
            <IconButton
              edge="start"
              color="inherit"
              aria-label="Settings"
              onClick={() => setDrawerOpen(true)}
            >
              <MenuIcon />
            </IconButton>
            <Typography variant="h6" sx={{ flexGrow: 1 }}>
              {`react-signals-plot ${packageJson.version}`}
            </Typography>
            <IconButton
              color="inherit"
              aria-label="GitHub repository"
              href="https://github.com/gromtech/react-signals-plot"
            >
              <GitHubIcon />
            </IconButton>
          </Toolbar>
        </AppBar>
        <Drawer
          anchor="left"
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          slotProps={{ paper: { sx: { width: 300, padding: 2 } } }}
        >
          <NumberSelect
            id="number-of-points"
            label="Number of points"
            value={size}
            options={DATA_SIZES}
            disabled={settingsUpdating}
            onChange={resizeData}
          />
          <NumberSelect
            id="number-of-visible-points"
            label="Number of visible points"
            value={samplesLimit}
            options={SAMPLES_LIMITS}
            disabled={settingsUpdating}
            onChange={setSamplesLimit}
          />
          <FormGroup>
            <FormControlLabel
              label="Zoom by rect (click events)"
              control={
                <Checkbox
                  checked={zoomByRect}
                  disabled={settingsUpdating}
                  onChange={(event) => setZoomByRect(event.target.checked)}
                />
              }
            />
            <FormControlLabel
              label="Use other labels"
              control={
                <Checkbox
                  checked={useOtherLabels}
                  onChange={(event) => setUseOtherLabels(event.target.checked)}
                />
              }
            />
          </FormGroup>
        </Drawer>
        <ReactSignalsPlot
          style={{ width: '100%', height: 'calc(100% - 120px)' }}
          data={series.data}
          samplesLimit={samplesLimit}
          labels={useOtherLabels ? OTHER_LABELS : series.labels}
          interactive
          zoomByRect={zoomByRect}
        />
        <div style={{ paddingTop: 20 }}>Roman Guseinov, 2020–{CURRENT_YEAR}</div>
      </div>
    </ThemeProvider>
  );
}

createRoot(document.getElementById('app')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
