# BUNLO (बुन लो) — Design System & Visual Specification

---

## 1. Design Philosophy: Tactile Editorial Minimalism

BUNLO's visual language is guided by three core design tenets:
1. **Material Truth**: Design that honors the physical qualities of hand-knitted wool—texture, weight, and human touch.
2. **Kinetic Restraint**: Motion is deliberate and physical. Every animation has clear spatial logic and strict duration budgets ($\le 300\text{ms}$ for micro-interactions).
3. **Typographic Decisiveness**: Clean, unornamented editorial layout where negative space and monumental scale create elegance rather than decorative borders or heavy gradients.

---

## 2. Color Palette & Design Tokens

```
+---------------------------------------------------------------------------------------+
|  COLOR SYSTEM                                                                         |
|                                                                                       |
|  [ #FFFFFF ] Pure White         -- Canvas background & inverse pill text              |
|  [ #111111 ] Deep Charcoal      -- Primary typography, borders & solid pill CTA       |
|  [ #E84A27 ] Terracotta Accent  -- Live bag count badge, section numbering (01, 02)   |
|  [ #767676 ] Muted Neutral      -- Secondary subtitles, captions & metadata           |
|  [ #E5E5E5 ] Hairline Border    -- 1px editorial structural lines & card borders      |
|  [ #F9F9F9 ] Soft Surface       -- Neutral image background tint & card fills         |
|  [ #EFEFEF ] Watermark Gray     -- Giant cropped footer typography                    |
|  [ rgba(17,17,17,0.32) ] Dimmer -- Cart & modal backdrop scrim                        |
+---------------------------------------------------------------------------------------+
```

### 2.1 Color Tokens Table
| Token Name | Hex / Value | CSS Variable | Semantic Usage |
| :--- | :--- | :--- | :--- |
| `color-canvas` | `#FFFFFF` | `--bunlo-canvas` | Primary document background, clean surface |
| `color-ink` | `#111111` | `--bunlo-ink` | Primary text, titles, solid pill buttons |
| `color-terracotta` | `#E84A27` | `--bunlo-terracotta` | High-visibility accent, cart badge, editorial indices |
| `color-muted` | `#767676` | `--bunlo-muted` | Secondary descriptions, SKU numbers, timestamps |
| `color-border` | `#E5E5E5` | `--bunlo-border` | Subtle 1px dividers, card outlines, steppers |
| `color-surface` | `#F9F9F9` | `--bunlo-surface` | Secondary panel backgrounds, thumbnail frames |
| `color-watermark` | `#EFEFEF` | `--bunlo-watermark` | Edge-to-edge cropped footer typography |
| `color-scrim` | `rgba(17, 17, 17, 0.32)` | `--bunlo-scrim` | Cart drawer & modal backdrop overlay |

---

## 3. Typography & Hierarchy System

BUNLO pairs an expressive contemporary sans-serif with an uncompromising, mechanical monospace.

### 3.1 Font Families
* **Primary Sans (`--font-sans`)**: **Plus Jakarta Sans** (Google Fonts variable font)
  * *Weights*: 300 (Light), 400 (Regular), 500 (Medium), 600 (Semi-Bold), 700 (Bold)
  * *Characteristics*: Crisp geometric terminals with gentle humanist warmth.
* **Secondary Monospace (`--font-mono`)**: **IBM Plex Mono** (Google Fonts)
  * *Weights*: 400 (Regular), 500 (Medium)
  * *Characteristics*: Industrial precision, perfect alignment for numbers, prices, and numbered index callouts.

### 3.2 Typographic Hierarchy Scale
| Role | Font Family | Size (Desktop / Mobile) | Weight | Tracking (Letter-Spacing) | Case |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Wordmark** | Plus Jakarta Sans | `18px / 16px` | 600 | `0.28em` (`letter-spacing: 0.28em`) | Uppercase (`B U N L O`) |
| **Hero Title** | Plus Jakarta Sans | `56px / 36px` | 700 | `-0.02em` | Uppercase |
| **Section Title** | Plus Jakarta Sans | `36px / 28px` | 700 | `-0.01em` | Uppercase |
| **Eyebrow Label** | Plus Jakarta Sans | `11px / 10px` | 600 | `0.18em` | Uppercase |
| **Product Card Title**| Plus Jakarta Sans | `14px / 13px` | 600 | `0.04em` | Uppercase |
| **Price Tag** | IBM Plex Mono | `14px / 13px` | 500 | `0.00em` | Normal (`₹3,400` / INR) |
| **Editorial Body** | Plus Jakarta Sans | `16px / 15px` | 400 | `0.00em` | Normal sentence |
| **Index Number** | IBM Plex Mono | `13px / 12px` | 500 | `0.08em` | Normal (`01`, `02`, `03`) |
| **Cart Badge** | IBM Plex Mono | `10px / 9px` | 600 | `0.00em` | Normal (`1`, `2`) |
| **Giant Watermark** | Plus Jakarta Sans | `180px / 96px` | 800 | `-0.04em` | Uppercase (`BUNLO`) |

---

## 4. Spacing, Layout & Responsive Grid

The layout is built upon a strict **8-point base grid**:

```css
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-6: 24px;
--space-8: 32px;
--space-12: 48px;
--space-16: 64px;
--space-24: 96px;
--space-32: 128px;
```

### 4.1 Responsive Containers & Breakpoints
* **Mobile (`< 640px`)**: Single-column layout, 16px horizontal screen padding, 100vw cart drawer.
* **Tablet (`640px – 1024px`)**: Two-column product grid, 32px horizontal screen padding.
* **Desktop (`1024px – 1440px`)**: Three-column staggered product grid, 48px horizontal padding, 420px cart drawer.
* **Max Width**: `1440px` centered container with fluid edge gutters.

---

## 5. Scroll-Driven Radial Blur Dispersion Animation Physics

The BUNLO homepage hero features a signature physics-based scroll animation that disperses 12 perimeter photographs outward while keeping the central title sharp.

```
       [Img 11]         [Img 0]          [Img 1]
           ^               ^                ^
            \              |               /
             \             |              /
 [Img 10] <---   +--------------------+   ---> [Img 2]
                 | COLORFUL ALPACA    |
                 | KNITWEAR           |
  [Img 9] <---   | ------------------ |   ---> [Img 3]
                 | HAND-KNIT SWEATERS |
            /    | [ SHOP BUTTON ]    |    \
           /     +--------------------+     \
          v                |                 v
       [Img 8]             v              [Img 4]
                        [Img 6]
```

### 5.1 Mechanical Scroll Parameters
* **Scroll Wrapper Height**: `215vh`.
* **Sticky Viewport Container**: `position: sticky; top: 0; height: 100vh; overflow: hidden;`.
* **Normalized Scroll Progress ($p$)**:
  $$\text{scrollTop} \in [0, \text{wrapperHeight} - \text{viewportHeight}]$$
  $$p = \frac{\text{scrollTop}}{1.15 \times \text{viewportHeight}} \in [0.0, 1.0]$$

### 5.2 Geometric Dispersion Equations
Let $i \in \{0, 1, 2, \dots, 11\}$ denote the 12 image positions spaced around an ellipse:
$$\theta_i = i \times \frac{2\pi}{12} + \theta_0$$
Where the rest coordinates $(x_i^{(0)}, y_i^{(0)})$ are placed on a perimeter ring:
$$x_i^{(0)} = R_x \cdot \cos(\theta_i), \quad y_i^{(0)} = R_y \cdot \sin(\theta_i)$$
$$(R_x \approx 42vw, \quad R_y \approx 38vh)$$

As scroll progress $p \in [0.0, 1.0]$ increases:
1. **Radial Drift Displacement Vector $(dx_i, dy_i)$**:
   $$dx_i(p) = p \cdot D \cdot \cos(\theta_i), \quad dy_i(p) = p \cdot D \cdot \sin(\theta_i)$$
   Where dispersion distance $D = 240\text{px}$.
2. **Scale Transformation ($S$)**:
   $$S(p) = 1.0 + 0.18 \cdot p \quad (1.0 \to 1.18)$$
3. **Gaussian Blur ($B$)**:
   $$B(p) = 22 \cdot p \text{ px} \quad (0\text{px} \to 22\text{px})$$
4. **Perimeter Image Opacity ($\alpha_{\text{img}}$)**:
   $$\alpha_{\text{img}}(p) = \begin{cases} 
   1.0 & p < 0.20 \\
   1.0 - \frac{p - 0.20}{0.75} & 0.20 \le p \le 0.95 \\
   0.0 & p > 0.95 
   \end{cases}$$
5. **Centerpiece Subtitle & CTA Opacity ($\alpha_{\text{sub}}$)**:
   $$\alpha_{\text{sub}}(p) = \begin{cases}
   1.0 - \frac{p}{0.40} & p \le 0.40 \\
   0.0 & p > 0.40
   \end{cases}$$
6. **Main Headline Opacity & Sharpness**:
   Remains at `opacity: 1.0` and `filter: blur(0px)` across the full dispersion cycle until standard scroll engages `#shop` at $p = 1.0$.

### 5.3 Hardware Acceleration & Performance Rules
* Every perimeter element utilizes composite-only properties: `transform: translate3d(...) scale(...)` and `filter: blur(...)`.
* Avoid layout recalculations by setting `will-change: transform, filter, opacity;` strictly on animating elements.
* On devices where `@media (prefers-reduced-motion: reduce)` is active, the radial drift and blur are disabled; items gently fade into the collection without spatial displacement.

---

## 6. Component Specifications & Micro-Interactions

### 6.1 Fixed Header
* **Dimensions**: Height `64px`, `border-bottom: 1px solid #E5E5E5`, backdrop blur `rgba(255, 255, 255, 0.9)`.
* **Left**: Wordmark `B U N L O` (`letter-spacing: 0.28em`, `font-size: 16px`, `font-weight: 600`).
* **Right Elements**:
  * **Shopping Bag Button**:
    * Minimal custom SVG outline icon (20x20px).
    * Live terracotta counter badge: `background-color: #E84A27`, `#FFFFFF` text, `font-family: 'IBM Plex Mono'`, circular pill with min-width `18px`, height `18px`, centered text.
    * Animate scale bounce (`scale(1.25) -> scale(1.0)`, duration: 250ms) whenever quantity updates.
  * **Hamburger Menu Button (`☰`)**:
    * 3 horizontal hairlines (width: 20px, height: 1.5px, gap: 5px, color: `#111111`).
    * Smooth hover shift.

### 6.2 Full-Screen Navigation Overlay
* **Canvas**: Fixed full-screen container (`inset: 0`, `z-index: 50`, `background-color: #FFFFFF`).
* **Close Button (`✕`)**:
  * Located top-right in exact alignment with header action area.
  * 40x40px circular button, `background-color: #F2F2F2`, `#111111` cross mark.
  * Hover state: `transform: rotate(90deg) scale(1.05)`, transition 300ms ease-out.
* **Navigation Links**:
  * Positioned lower-left (`bottom: 80px`, `left: 64px`).
  * Stacked vertically with 32px gaps.
  * Numbered index in terracotta monospace (`IBM Plex Mono`, `#E84A27`, `font-size: 14px`) followed by uppercase title (`Plus Jakarta Sans`, `font-size: 40px`, `font-weight: 700`, color: `#111111`).
  * Hover: Title slides 8px right (`transform: translateX(8px)`), transition 200ms ease-out.

### 6.3 The Collection Grid (`#shop`)
* **3-Column Staggered Layout**:
  * Column 1: Row offset `0px`.
  * Column 2: Row offset `48px` (editorial vertical stagger).
  * Column 3: Row offset `16px`.
* **Product Card**:
  * Aspect Ratio: Strictly `4:5` (`aspect-ratio: 4 / 5`).
  * Image Container: `overflow: hidden; background-color: #F9F9F9;`.
  * Hover State: Image scales smoothly to `scale(1.035)` over 450ms (`cubic-bezier(0.16, 1, 0.3, 1)`).
  * Typography Block:
    * Row 1: Uppercase Title on left, Monospace Price on right.
    * Row 2: Subtle secondary callout (`SELECT SIZE` or `QUICK ADD`).

### 6.4 Dedicated Product Detail Page (PDP View)
* **Back Navigation**: Minimal `← BACK TO SHOP` link with left arrow animation on hover.
* **Gallery (Left)**: 4:5 large primary image with smooth thumbnail carousel below.
* **Product Engine (Right)**:
  * Title: 32px uppercase bold.
  * Price: 24px `IBM Plex Mono` bold.
  * Size Selector:
    * Sized knitwear: Segmented horizontal row of pills (`S`, `M`, `L`, `XL`).
    * Inactive: `border: 1px solid #E5E5E5; color: #111111;`.
    * Active: `border: 1.5px solid #111111; background-color: #111111; color: #FFFFFF;`.
  * Quantity Stepper:
    * 3-part bordered container `[ - | 1 | + ]`.
    * Height: 44px; width: 120px; centered monospace quantity text.
  * Primary CTA:
    * Full-width black pill button **`ADD TO CART`**.
    * Height: `52px`, `background: #111111`, `color: #FFFFFF`, `border-radius: 9999px`.
    * Hover state: `background: #2A2A2A`, subtle press state `transform: scale(0.98)`.
* **Toast Notification**:
  * Fixed bottom-right (`bottom: 24px; right: 24px; z-index: 60;`).
  * White card with 1px border `#E5E5E5` and soft elevation shadow (`box-shadow: 0 10px 30px rgba(0,0,0,0.08)`).
  * Content: Terracotta checkmark icon + `Added to cart • [Product Title]`.
  * Auto-dismisses after 2.6s with smooth slide-down and fade.

### 6.5 Slide-Out Cart Drawer (`YOUR CART`)
* **Dimensions**: `width: 420px; max-width: 100vw; height: 100vh; position: fixed; right: 0; top: 0; z-index: 50;`.
* **Backdrop**: `background-color: rgba(17, 17, 17, 0.32); backdrop-filter: blur(4px);`.
* **Empty State**: Centered bag icon, `YOUR CART IS EMPTY`, `Add something colorful to it.`, bordered pill CTA.
* **Populated State**:
  * Line Item: 64x80px thumbnail, uppercase title, variant label (`SIZE: M`), unit price (`₹3,400`), compact stepper, `REMOVE` button.
  * Footer: Hairline divider, `SUBTOTAL` in `IBM Plex Mono` (e.g. `₹3,400`), `SHIPPING: FREE WORLDWIDE`.
  * Full-width pill **`CHECKOUT WITH RAZORPAY`** button initiating server order creation (`/api/checkout/create-order`) and opening the Razorpay Standard Checkout modal with seamless UPI QR/Intent, debit/credit cards, and netbanking.

### 6.6 "OUR WOOL" Section (`#wool`)
* **Asymmetry**: 5-column left manifesto column, 7-column right detail column.
* **Blocks 01, 02, 03**: Hairline 1px `#E5E5E5` borders, bold terracotta monospace numerals (`01`, `02`, `03`), concise artisanal heritage narratives.

### 6.7 Footer & Giant Watermark (`#contact`)
* **Columns**: 3-column editorial arrangement with minimal newsletter input.
* **Watermark**: Monumental `B U N L O` wordmark set in light-gray `#EFEFEF` cropped off the bottom viewport edge, giving the page an anchor of physical weight.
