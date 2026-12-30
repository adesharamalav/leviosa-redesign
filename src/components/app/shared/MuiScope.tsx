import type { ReactNode } from 'react'
import { StyledEngineProvider, ThemeProvider } from '@mui/material/styles'
import { muiTheme } from '@/theme/muiTheme'

/**
 * MUI is only used for two accessible widgets (staff-login Dialog, FAQ Accordion), both in
 * lazily loaded chunks. Scoping the provider here keeps MUI + Emotion (~50 KB gzipped) out of
 * the initial bundle. enableCssLayer puts MUI styles in @layer mui, below Tailwind utilities.
 */
export function MuiScope({ children }: { children: ReactNode }) {
  return (
    <StyledEngineProvider enableCssLayer>
      <ThemeProvider theme={muiTheme}>{children}</ThemeProvider>
    </StyledEngineProvider>
  )
}
