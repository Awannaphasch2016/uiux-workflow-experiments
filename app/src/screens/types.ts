import type { ComponentType } from 'react'

export type ScreenRoute = {
  /** Figma frame code, e.g. "P1-01" */
  code: string
  /** Thai title from the Figma frame name */
  title: string
  path: string
  Component: ComponentType
}
