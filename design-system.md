## Overview

Revolut's marketing canvas operates in a high-contrast two-mode system: a
**near-black storytelling canvas** (`#000000`)
that hosts hero bands, product mockups, and the planning section, alternating
with **white catalogue bands** (`#ffffff`) that
host comparison tables, FAQ rows, and download tiles. The two modes switch
in full-bleed bands rather than soft transitions; sections slam against each
other to create the magazine-spread rhythm the brand is known for.

The display typography is **Aeonik Pro at weight 500**, used at sizes from
20px to 136px. Body type is **Inter** at weight 400.

The brand accent is `#494fdf` — a saturated cobalt violet — but it appears scarcely on marketing surfaces. The actual primary CTA on the hero is the **white pill on black**.

**Key Characteristics:**
- Two-mode canvas system — true black (#000000) for storytelling, white (#ffffff) for browsing — switched in full-bleed bands.
- Display typography is Inter (substitute for Aeonik Pro) at weight 500 with tight lineHeight: 1.0 and large negative letter-spacing on display sizes.
- Primary CTA is a white pill with black text on dark canvas. Cobalt-violet #494fdf reserved for featured plan cards and secondary CTAs.
- All buttons are pill-shaped (border-radius: 9999px); content cards use 20px radius; inputs use 12px radius.
- No drop shadows. Elevation is canvas + surface-luminance shifts.

## Colors

### Brand & Accent
- Cobalt Violet: #494fdf (featured plan cards, brand wordmark, secondary CTAs on white)
- Cobalt Bright: #4f55f1 (inline link colour)
- Cobalt Deep: #3a40c4 (active/pressed state)
- On-Primary: #ffffff

### Surface
- Canvas Light: #ffffff
- Canvas Dark: #000000
- Surface Soft: #f4f4f4
- Surface Card: #ffffff
- Surface Deep: #0a0a0a
- Surface Elevated: #16181a
- Hairline Light: #e2e2e7
- Hairline Dark: rgba(255,255,255,0.12)
- Hairline Strong: #191c1f

### Text
- Ink: #191c1f
- Body: #1f2226
- Charcoal: #3a3d40
- Mute: #505a63
- Ash: #5c5e60
- Stone: #8d969e
- Faint: #c9c9cd
- On-Dark: #ffffff
- On-Dark Mute: rgba(255,255,255,0.72)

### Semantic
- Accent Teal: #00a87e
- Accent Light Blue: #007bc2
- Accent Blue Link: #376cd5
- Accent Light Green: #428619
- Accent Warning: #ec7e00
- Accent Pink: #e61e49
- Accent Danger: #e23b4a

## Typography

| Token | Size | Weight | Line Height | Letter Spacing | Use |
|---|---|---|---|---|---|
| display-xxl | 136px | 500 | 1.0 | -2.72px | Hero title |
| display-xl | 80px | 500 | 1.0 | -0.8px | Section openers |
| display-lg | 48px | 500 | 1.21 | -0.48px | Sub-section titles |
| display-md | 40px | 500 | 1.2 | -0.4px | Feature card titles |
| heading-lg | 32px | 500 | 1.19 | -0.32px | Plan card titles |
| heading-md | 24px | 500 | 1.33 | 0 | Section sub-titles |
| heading-sm | 20px | 500 | 1.4 | 0 | List headers |
| body-lg | 18px | 400 | 1.56 | -0.09px | Marketing prose |
| body-md | 16px | 400 | 1.5 | 0.24px | Default body |
| body-md-bold | 16px | 600 | 1.5 | 0.16px | Emphatic body |
| body-sm | 14px | 400 | 1.43 | 0 | Captions |
| button-lg | 20px | 500 | 1.4 | 0 | Hero CTAs |
| button-md | 16px | 600 | 1.5 | 0.24px | Default button label |
| button-sm | 14px | 600 | 1.43 | 0 | Pill chips |
| caption | 13px | 400 | 1.4 | 0 | Footer |

## Layout
- Base unit: 4px
- Section padding: 88px vertical
- Band padding: 120px on hero
- Card internal padding: 32px
- Max content width: 1200px

## Border Radius
- none: 0px (hero bands, footer)
- sm: 8px (inline tags)
- md: 12px (inputs, download tiles)
- lg: 20px (feature cards, plan cards)
- xl: 28px (product mockup containers)
- full: 9999px (buttons, pills, badges)

## Components

### Buttons
- button-primary: bg white, text black, pill shape, 48px height, 14px 28px padding
- button-dark: bg black, text white, pill shape
- button-soft: bg #f4f4f4, text #191c1f, pill shape
- button-outline-light: bg white, text #191c1f, 1px solid #191c1f, pill shape
- button-outline-dark: bg black, text white, 1px solid white, pill shape

### Cards
- feature-card-light: bg white, 1px solid #e2e2e7, 20px radius, 32px padding
- feature-card-dark: bg #16181a, text white, 20px radius, 32px padding
- plan-card: bg #16181a, text white, 20px radius, 32px padding
- plan-card-featured: bg #494fdf, text white, 20px radius, 32px padding

## Do's and Don'ts

### Do
- Switch full bands between black (storytelling) and white (catalogue)
- Use white pill button as primary CTA on dark bands
- Reserve #494fdf for featured plan card and brand wordmark
- Use Inter for all text (body and display)
- Apply pill shape to every button; 20px radius to cards; 12px to inputs
- No drop shadows — use surface-luminance shifts only

### Don't
- Don't use accent colours as button surfaces
- Don't use near-black canvas — use true #000000
- Don't add drop shadows on cards
- Don't loosen lineHeight past 1.0 on display sizes
- Don't use gradients

## Responsive Breakpoints
- Desktop XL: >= 1440px (4-up plan grid)
- Desktop: 1280-1439px
- Tablet Large: 1024-1279px (4-up plans, 3-up features)
- Tablet: 768-1023px (2-up plans, 2-up features)
- Mobile Large: 426-767px (1-up all, hero clamps to 64px)
- Mobile: <= 425px (1-up all, hero clamps to 48px)
