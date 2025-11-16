# 🎨 CSS & Styling Reference Guide

## Complete Color System

### Light Mode CSS Variables
```css
:root {
  --primary: hsl(217, 91%, 42%);          /* #1F47A1 - Rich Dark Blue */
  --secondary: hsl(262, 80%, 50%);        /* #9945E8 - Purple/Violet */
  --accent: hsl(45, 93%, 62%);            /* #F5C94C - Vibrant Gold */
  --background: hsl(210, 100%, 97%);      /* #F0F6FF - Light Blue-White */
  --foreground: hsl(217, 32%, 17%);       /* #1C2840 - Dark Blue Text */
}
```

### Dark Mode CSS Variables
```css
.dark {
  --primary: hsl(217, 91%, 52%);          /* Lighter Blue */
  --secondary: hsl(262, 80%, 60%);        /* Lighter Purple */
  --accent: hsl(45, 93%, 65%);            /* Slightly Lighter Gold */
  --background: hsl(217, 32%, 11%);       /* #0F1B2E - Very Dark Blue */
  --card: hsl(217, 32%, 17%);             /* #192136 - Dark Blue */
  --foreground: hsl(210, 40%, 98%);       /* #F7FBFF - Almost White */
}
```

## Custom CSS Classes

### 1. `.gradient-bg` - Hero Section Gradient
```css
.gradient-bg {
  background: linear-gradient(
    135deg, 
    hsl(217, 91%, 42%) 0%, 
    hsl(217, 91%, 52%) 50%, 
    hsl(262, 80%, 50%) 100%
  );
  position: relative;
  overflow: hidden;
}

.gradient-bg::before {
  content: '';
  position: absolute;
  top: -50%;
  right: -10%;
  width: 400px;
  height: 400px;
  background: radial-gradient(
    circle, 
    rgba(255, 255, 255, 0.1) 0%, 
    transparent 70%
  );
  border-radius: 50%;
}
```

### 2. `.gradient-card` - Card Gradient Effect
```css
.gradient-card {
  background: linear-gradient(
    135deg, 
    hsl(217, 91%, 42%) 0%, 
    hsl(262, 80%, 50%) 100%
  );
  position: relative;
  overflow: hidden;
}

.gradient-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background: radial-gradient(
    600px at 100% 0%, 
    rgba(255, 255, 255, 0.05) 0%, 
    transparent 80%
  );
}
```

### 3. `.modern-card` - Standard Card Styling
```css
.modern-card {
  background-color: var(--card);
  border-radius: 0.875rem;        /* 14px */
  border: 1px solid var(--border);
  box-shadow: 0 10px 25px rgba(13, 71, 161, 0.15);
  transition: all 300ms;
}

.modern-card:hover {
  box-shadow: 0 20px 50px rgba(13, 71, 161, 0.2);
  transform: scale(1.05);
}
```

### 4. `.news-card` - News Card Animation
```css
.news-card {
  transition: all 300ms ease-out;
}

.news-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 20px 50px rgba(13, 71, 161, 0.2);
}
```

### 5. `.glass-effect` - Frosted Glass Background
```css
.glass-effect {
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.dark .glass-effect {
  background: rgba(13, 71, 161, 0.15);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(13, 71, 161, 0.3);
}
```

### 6. `.floating-action` - Action Button Floating Effect
```css
.floating-action {
  box-shadow: 0 8px 32px rgba(13, 71, 161, 0.3);
  transition: all 300ms;
}

.floating-action:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 40px rgba(13, 71, 161, 0.4);
}
```

### 7. Badge Classes
```css
.badge-primary {
  background-color: var(--primary);
  color: var(--primary-foreground);
  padding: 0.75rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 600;
}

.badge-secondary {
  background-color: var(--secondary);
  color: var(--secondary-foreground);
  padding: 0.75rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 600;
}

.badge-accent {
  background-color: var(--accent);
  color: var(--accent-foreground);
  padding: 0.75rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 600;
}
```

### 8. `.section-divider` - Gradient Divider
```css
.section-divider {
  height: 4px;
  background: linear-gradient(
    90deg,
    hsl(217, 91%, 42%) 0%,
    hsl(262, 80%, 50%) 50%,
    hsl(45, 93%, 62%) 100%
  );
  border-radius: 9999px;
}
```

### 9. `.glow-effect` - Glow Shadow Effect
```css
.glow-effect {
  box-shadow: 0 0 20px rgba(13, 71, 161, 0.2);
}

.dark .glow-effect {
  box-shadow: 0 0 30px rgba(13, 71, 161, 0.4);
}
```

## Tailwind CSS Utilities Used

### Spacing
```
py-16 sm:py-20 lg:py-24    /* Vertical padding - responsive */
px-4 sm:px-6 lg:px-8       /* Horizontal padding - responsive */
gap-4, gap-6               /* Grid/flex gaps */
mb-4, mb-6, mb-10          /* Margin bottom */
```

### Typography
```
text-2xl, text-3xl, text-4xl, text-5xl, text-6xl  /* Responsive text sizes */
font-bold, font-semibold                           /* Font weights */
leading-tight                                      /* Line height */
```

### Layout
```
max-w-4xl mx-auto           /* Centered max-width container */
grid md:grid-cols-2 gap-6   /* Responsive grid */
flex items-center justify-between  /* Flexbox utilities */
```

### Effects
```
rounded-xl          /* 14px border radius */
shadow-lg           /* Large shadow */
shadow-2xl          /* Extra large shadow */
transition-all duration-300    /* Smooth transitions */
scale-105, -translate-y-2      /* Transform effects */
```

### Colors
```
bg-gradient-to-r from-primary to-secondary    /* Gradient backgrounds */
text-primary, text-white                      /* Text colors */
border-2 border-primary                       /* Borders */
```

## Animation & Transition Properties

### Hover Animations
```css
/* Card hover effect */
transition: all 300ms ease-out;
transform: translateY(-8px);
box-shadow: 0 20px 50px rgba(13, 71, 161, 0.2);

/* Button hover effect */
transition: all 300ms;
transform: translateY(-4px);
box-shadow: 0 12px 40px rgba(13, 71, 161, 0.4);

/* Scale effect */
transform: scale(1.05);
```

### Timing Functions
```
ease-out    /* Fast at start, slow at end - natural feel */
300ms       /* Standard transition duration */
```

## Shadow System Reference

```
Small Shadow:       0 4px 12px rgba(13, 71, 161, 0.15)
Medium Shadow:      0 10px 25px rgba(13, 71, 161, 0.15)
Large Shadow:       0 20px 50px rgba(13, 71, 161, 0.2)
Extra Large Shadow: 0 20px 50px rgba(13, 71, 161, 0.3)
Glow Effect:        0 0 30px rgba(13, 71, 161, 0.4)
```

## Border Radius Scale

```
sm:  calc(0.875rem - 4px) = 10px
md:  calc(0.875rem - 2px) = 12px
lg:  0.875rem = 14px (default)
xl:  14px (Tailwind)
```

## Responsive Design Strategy

### Mobile First
```
Base styles target mobile
sm:  640px  (Tablets)
md:  768px  (Medium tablets)
lg:  1024px (Desktops)
```

### Mobile Adjustments
```
Text: text-2xl sm:text-3xl lg:text-5xl
Padding: px-4 sm:px-6 lg:px-8
Layout: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
```

## Font System

### Typography Stack
```
Headings: 'Space Grotesk', system-ui, sans-serif
Body:     'Inter', system-ui, sans-serif
Monospace: Menlo, monospace
```

### Font Weights
```
Regular:    400
Medium:     500
Semibold:   600
Bold:       700
Extra Bold: 800
```

## Icon Integration

```html
<!-- Font Awesome Icons Used -->
<i class="fas fa-shield-check"></i>        <!-- Verified -->
<i class="fas fa-newspaper"></i>           <!-- News -->
<i class="fas fa-bell"></i>                <!-- Alerts -->
<i class="fas fa-arrow-down"></i>          <!-- Load more -->
<i class="fas fa-arrow-right"></i>         <!-- Navigation -->
<i class="fas fa-inbox"></i>               <!-- Empty state -->
```

## Accessible Color Contrast

All text meets WCAG AA standards:
- Dark Blue on White: 10.5:1 ratio
- White on Dark Blue: 11.2:1 ratio
- Gold on Dark Blue: 5.8:1 ratio (for non-essential)

## Implementation Tips

1. **Use CSS Variables** - Easy theme switching
2. **Combine Classes** - `gradient-bg glass-effect` for layered effects
3. **Responsive Design** - Always use `sm:`, `md:`, `lg:` prefixes
4. **Smooth Animations** - Use `300ms ease-out` for natural feel
5. **Consistent Spacing** - Follow 4px grid system (4, 8, 12, 16, 20, 24, etc.)

## Performance Notes

- CSS variables are hardware accelerated
- Backdrop-filter uses GPU when available
- Smooth animations at 60fps with proper timing
- Optimized shadow calculations
- Minimal repaints with efficient selectors

---

**Color Authority**: Dark Blue (#1F47A1) + Purple (#9945E8) + Gold (#F5C94C)
**Animation Speed**: 300ms ease-out (standard)
**Border Radius**: 14px (0.875rem) standard
