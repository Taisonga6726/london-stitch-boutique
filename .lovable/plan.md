

# Plan: Add StarBorder animated button component

## What we're building
A reusable `StarBorder` wrapper component with an animated glowing border effect, adapted to the site's brand colors (lavender/purple palette). It will be applied to the main CTA buttons across the site.

## Steps

### 1. Create StarBorder component
Create `src/components/StarBorder.tsx` — a TypeScript/React adaptation of the provided code. Key adaptations:
- Default color: `#b892c9` (site's lavender) instead of `white`
- Inner content background: transparent/inherit from parent instead of black
- Inner border color: matches site theme (`border-border`)
- Rounded corners: `rounded-sm` to match existing buttons
- Supports `as` prop for rendering as `Link`, `button`, or any element

### 2. Create StarBorder CSS
Create `src/components/StarBorder.css` with the keyframes and positioning styles from the provided code, adjusted:
- `border-radius` changed from `20px` to `2px` (rounded-sm)
- `.inner-content` background uses CSS variable `var(--background)` or transparent instead of black
- Text color inherits from parent

### 3. Apply StarBorder to main buttons
Update these buttons to wrap with `StarBorder`:

- **Index.tsx** (line 29-34): Hero CTA "Shop Collection" button
- **Cart.tsx** (line 93-98): Checkout button
- **Cart.tsx** (line 126-131): Submit order button
- **Admin.tsx** (line 219): Login button

Small utility buttons (quantity +/-, delete, tabs, filters) will NOT get the effect — only primary action buttons.

## Technical details
- Component file: `src/components/StarBorder.tsx`
- CSS file: `src/components/StarBorder.css`
- The `StarBorder` component will accept `as` prop to render as `Link` (from react-router) or `button`
- Color defaults to `#b892c9`, speed to `6s`

