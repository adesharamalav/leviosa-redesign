import { createTheme } from '@mui/material/styles'
import { tokens } from './tokens'

const { color, font, radius } = tokens

/**
 * MUI is used only for complex accessible widgets (Dialog focus-trap, Accordion).
 * Its theme is generated from the same tokens as Tailwind so both look identical.
 */
export const muiTheme = createTheme({
  cssVariables: true,
  spacing: 4,
  shape: { borderRadius: radius.lg },
  palette: {
    mode: 'light',
    primary: { main: color.primary, dark: color['primary-hover'], contrastText: '#fff' },
    secondary: { main: color.ink, contrastText: '#fff' },
    error: { main: color.danger },
    success: { main: color.success },
    text: { primary: color.ink, secondary: color['ink-muted'] },
    background: { default: '#FFFFFF', paper: '#FFFFFF' },
    divider: color.border,
  },
  typography: {
    fontFamily: font.sans,
    button: { textTransform: 'none', fontWeight: 600 },
  },
  transitions: {
    // Keep MUI transitions in line with our motion tokens
    duration: { enteringScreen: 250, leavingScreen: 200, standard: 250 },
  },
  components: {
    MuiButtonBase: { defaultProps: { disableRipple: true } },
    MuiPaper: { defaultProps: { elevation: 0 } },
  },
})
