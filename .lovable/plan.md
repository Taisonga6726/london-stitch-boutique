

# Plan: Fix StarBorder glow animation

## Problem
The StarBorder glow effect is invisible because:
1. The radial gradient is too small (`transparent 10%` — almost no visible glow)
2. The container padding (`thickness: 1px`) leaves no room for the glow to show
3. The inner background fully covers the animated gradient layers

## Changes

### 1. Fix `StarBorder.css`
- Increase gradient layer height from `50%` to `100%` for more coverage
- Remove the negative offsets (`bottom: -12px`, `top: -12px`) that push gradients out of view
- Keep `.star-border-inner` background as `hsl(var(--background))` (site theme)
- Add small margin inside inner content so the glow peeks through around the border

### 2. Fix `StarBorder.tsx`
- Change radial gradient from `transparent 10%` to `transparent 70%` so the glow blob is much larger and visible
- Increase default `thickness` from `1` to `2` so there's padding for the glow to show
- Change default color to `#d0a8d7` (matching button bg — lavender)

### 3. Update `Index.tsx` button
- Change StarBorder `color` prop to `#d0a8d7` to match the button's lavender background
- Keep the `bg-[#d0a8d7]` on the inner span as-is

No changes to Cart.tsx or Admin.tsx buttons beyond what the color default handles.

