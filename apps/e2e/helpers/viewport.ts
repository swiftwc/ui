import type { TestInfo } from '@playwright/test'

/** The three widths every story runs at (see `playwright.config.ts`). */
export const PHONE = 375
export const TABLET = 800
export const DESKTOP = 1100

/** Width of the project's viewport. Tests read this instead of the project name, so Chrome and WebKit projects behave the same. */
export const widthOf = (info: TestInfo): number => info.project.use.viewport?.width ?? 0
export const isPhone = (info: TestInfo) => PHONE === widthOf(info)
export const isDesktop = (info: TestInfo) => DESKTOP === widthOf(info)
