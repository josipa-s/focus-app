---
name: "Still"
description: "A calm, neutral monochrome ambient workspace design system with crisp grey-and-black surfaces, pillow-rounded floating widgets, and generous breathing room."
source:
  stitchProject: "Minimalist Ambient Productivity Workspace"
  projectId: "15639968739550062997"
  designSystem: "Still - Design System (assets/canvas_node_node_6639977107526483089)"
---

# Still — Design System

A calm, neutral monochrome ambient workspace. Atmospheric ambient scenes take center stage; lightweight, draggable widgets float on top. The palette is intentionally pure neutral grey and charcoal so the UI never clashes with the active ambient video or photograph.

## Overview

- **Visual language:** Warm Minimalism + Neutral Monochrome.
- **Surfaces:** crisp neutral greys (`#F9F9F9` → `#E2E2E2`) in light mode, deep charcoal neutrals (`#131313` → `#2A2A2A`) in dark mode.
- **Primary:** charcoal black. **Secondary:** soft slate grey. Both adapt over any ambient scene.
- **Hierarchy:** soft ambient shadows + subtle translucent frosted surfaces (`backdrop-blur-md`), never heavy drop shadows or thick borders.

## Colors

Pure neutral greys and charcoal black. Primary drives active timer controls, primary buttons, and active ambient/category indicators; secondary marks completed task states, subtle badges, and muted controls.

### Light

```yaml
colors:
  light:
    primary: "#000000"
    on-primary: "#FFFFFF"
    primary-container: "#3B3B3B"
    on-primary-container: "#FFFFFF"
    secondary: "#5E5E5E"
    on-secondary: "#FFFFFF"
    secondary-container: "#D4D4D4"
    on-secondary-container: "#1B1B1B"
    tertiary: "#3B3B3B"
    on-tertiary: "#E2E2E2"
    tertiary-container: "#747474"
    on-tertiary-container: "#FFFFFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#410002"
    background: "#F9F9F9"
    on-background: "#1B1B1B"
    surface: "#F9F9F9"
    surface-dim: "#DADADA"
    surface-bright: "#F9F9F9"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F3F3"
    surface-container: "#EEEEEE"
    surface-container-high: "#E8E8E8"
    surface-container-highest: "#E2E2E2"
    on-surface: "#1B1B1B"
    surface-variant: "#E2E2E2"
    on-surface-variant: "#474747"
    outline: "#777777"
    outline-variant: "#C6C6C6"
    inverse-surface: "#303030"
    inverse-on-surface: "#F1F1F1"
    inverse-primary: "#C6C6C6"
```

### Dark

```yaml
colors:
  dark:
    primary: "#FFFFFF"
    on-primary: "#1B1B1B"
    primary-container: "#D4D4D4"
    on-primary-container: "#000000"
    secondary: "#C6C6C6"
    on-secondary: "#1B1B1B"
    secondary-container: "#474747"
    on-secondary-container: "#E2E2E2"
    tertiary: "#E2E2E2"
    on-tertiary: "#1B1B1B"
    tertiary-container: "#919191"
    on-tertiary-container: "#000000"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#131313"
    on-background: "#E2E2E2"
    surface: "#131313"
    surface-dim: "#131313"
    surface-bright: "#393939"
    surface-container-lowest: "#0E0E0E"
    surface-container-low: "#1B1B1B"
    surface-container: "#1F1F1F"
    surface-container-high: "#2A2A2A"
    surface-container-highest: "#353535"
    on-surface: "#E2E2E2"
    surface-variant: "#474747"
    on-surface-variant: "#C6C6C6"
    outline: "#919191"
    outline-variant: "#474747"
    inverse-surface: "#E2E2E2"
    inverse-on-surface: "#303030"
    inverse-primary: "#5E5E5E"
```

### Base surface pairs

```yaml
surface:
  light:
    background: "#F9F9F9"
    surface: "#EEEEEE"
    foreground: "#1B1B1B"
    onSurface: "#474747"
    outline: "#C6C6C6"
  dark:
    background: "#131313"
    surface: "#1F1F1F"
    foreground: "#E2E2E2"
    onSurface: "#C6C6C6"
    outline: "#474747"
```

## Typography

**Rubik** for approachable, rounded-geometric headings and widget titles. **Plus Jakarta Sans** for crisp, readable notes and task lists. **Fira Code** for tabular timer readouts and duration counters. All numeric timer displays use `tabular-nums` so digits never jitter during countdowns.

```yaml
typography:
  display-lg:
    fontFamily: "Fira Code"
    fontSize: 48px
    fontWeight: 500
    lineHeight: 56px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Fira Code"
    fontSize: 32px
    fontWeight: 500
    lineHeight: 40px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Rubik"
    fontSize: 28px
    fontWeight: 500
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Rubik"
    fontSize: 20px
    fontWeight: 500
    lineHeight: 26px
    letterSpacing: 0px
  title-md:
    fontFamily: "Rubik"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
```

## Layout & Spacing

**Full-Bleed Canvas** layout on desktop (`1280px` and above): the ambient scene fills 100% of the viewport behind a collapsible left-side Ambients drawer, freely draggable floating widgets, and a compact bottom-center widget dock.

Spacing follows a strict `4px` / `8px` rhythm. Floating widgets use generous `20px`–`24px` internal padding (airy, uncrowded tasks and notes); the bottom dock stays compact (`8px` gaps, `12px` padding) to leave maximum room for the ambient scene.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 20px
  2xl: 24px
  3xl: 32px
```

## Shapes

Pillow Rounded language. Floating widgets use generous `24px` corners, internal inputs and ambient thumbnails use `14px`, and the bottom widget dock and primary action buttons use `9999px` pill radii.

```yaml
rounded:
  sm: 8px
  DEFAULT: 14px
  md: 16px
  lg: 24px
  full: 9999px
```

## Elevation & Depth

Soft Ambient Shadows + subtle translucent frosted surfaces (`backdrop-blur-md` on floating widgets and the collapsible drawer) let the ambient scene bleed through without hurting legibility. A whisper-thin `1px` `outline-variant` border at low opacity separates card edges from photography.

## Motion & Micro-interaction

Unhurried and tactile. Button presses and checkbox ticks resolve within `120ms`; the Ambients drawer and widget toggles glide over `240ms` with soft deceleration. Dragging widgets is immediate, with zero lag. Nothing pulses or loops decoratively.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone:** Quiet, grounded, unhurried. Labels concise and human ("Ambients", "Focus", "Rainy Kyoto Café", "Morning Studio"). Never use productivity hype ("Crush your goals!", "Supercharge", "Seamlessly").
- **Capitalisation:** Sentence case for task items, notes, and drawer subtitles; title case for ambient scene names and widget titles.
- **Terminology:** Always call spaces **Ambients** — never "Spaces", "Rooms", or "Worlds". The bottom bar is the **dock**, referenced only through icons and short labels ("Timer", "Todos", "Notes").
- **Action labels:** Short, direct verbs or nouns ("Start", "Pause", "Reset", "Add task").
- **Empty states:** Calm and brief ("Nothing on your list yet", "Jot down a thought...").

## Components

Component specs live as HTML sticker sheets in the Stitch design system:

- **Button** → `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Checkbox** → `checkbox-standard`, `checkbox-group`
- **Slider** → `slider-continuous`, `slider-discrete`, `slider-range`
- **Typography** → `typography-display`, `typography-body`, `typography-label`
