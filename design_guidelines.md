# Comprehensive Design Guidelines: Gamified Productivity App

## Design Approach

**Selected Framework:** Hybrid Approach - Modern Productivity System with Gamification Enhancement
- **Foundation:** Linear's clean aesthetic + Notion's organizational clarity
- **Enhancement:** Duolingo's playful gamification + custom data visualization
- **Rationale:** This app balances serious productivity features (dashboards, scheduling) with engaging gamification (rewards, points, wheel spinner), requiring both professional utility design and delightful visual feedback

## Core Design Elements

### A. Color Palette

**Base Colors (Dark Mode Primary):**
- Background: 220 15% 12% (deep charcoal)
- Surface: 220 15% 18% (elevated cards)
- Surface Hover: 220 15% 22%
- Border: 220 10% 28%
- Text Primary: 0 0% 95%
- Text Secondary: 0 0% 65%

**Light Mode:**
- Background: 0 0% 98%
- Surface: 0 0% 100%
- Border: 220 10% 88%
- Text Primary: 220 20% 15%
- Text Secondary: 220 10% 45%

**Point System Colors:**
- 🎫 Tickets: 280 75% 60% (vibrant purple)
- 💰 Yellow Coins: 45 95% 55% (bright gold)

**Category Colors:** User-defined via advanced color picker (HSL spectrum), with pre-populated vibrant options:
- Hygiene: 200 70% 50% (cyan blue)
- Work: 340 70% 55% (coral red)
- Fitness: 150 65% 45% (emerald green)
- Learning: 25 85% 60% (orange)
- Personal: 270 60% 60% (purple)

**Accent Colors:**
- Success: 142 70% 45% (green for task completion)
- Warning: 38 90% 55% (amber for deadlines)
- AI Chatbot: 190 80% 50% (tech teal)

### B. Typography

**Font Families:**
- Primary: Inter (CDN: Google Fonts) - UI, body text, data
- Display: Cal Sans or Sora (CDN: Google Fonts) - Section headers, dashboard titles
- Monospace: JetBrains Mono (CDN) - Point counters, numeric data

**Type Scale:**
- Hero/Section: text-4xl font-bold (dashboard headers)
- Subsection: text-2xl font-semibold
- Card Title: text-lg font-medium
- Body: text-base (tasks, descriptions)
- Caption: text-sm text-secondary (timestamps, metadata)
- Micro: text-xs (chart labels, badges)

### C. Layout System

**Spacing Primitives:** Tailwind units of 2, 4, 6, 8, 12, 16, 20
- Tight spacing: p-2, gap-2 (form inputs, chips)
- Standard: p-4, gap-4 (cards, list items)
- Section: p-6 to p-8 (main containers)
- Large gaps: gap-12, gap-16 (dashboard charts grid)

**Container Structure:**
- Sidebar Navigation: Fixed w-64 on desktop, slide-out drawer on mobile
- Main Content: max-w-7xl with px-4 md:px-8 responsive padding
- Dashboard Grid: grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6
- Calendar View: Full-width responsive calendar component

### D. Component Library

**Navigation:**
- Vertical sidebar with icon + label navigation
- Active state: Vibrant background (category color or primary accent) with icon color matching
- Icons: Heroicons for consistency (CheckCircle, Calendar, Wallet, Gift, ChatBubble, Cog)

**Cards & Surfaces:**
- Elevated cards: rounded-xl border with subtle shadow
- Task Cards: Include category color bar on left edge (4px thick)
- Reward Cards: Include emoji, color-coded background at 10% opacity, cost badge

**Data Visualization (Wallet Dashboard):**
- Chart Container: Dark surface with rounded-lg, p-6
- Chart Types: Candlestick (ApexCharts), Line, Pie, Heatmap, Stacked/Grouped Bars
- Timeframe Selector: Segmented control (Day/Week/Month) with smooth transitions
- Category Filters: Multi-select chips with emoji + color indicators
- Custom Configuration: Floating action button to save dashboard layouts

**Forms & Inputs:**
- Task Input: Large textarea with category dropdown, point type selector (🎫/💰)
- Color Picker: Full HSL spectrum wheel with saved color swatches
- Category Manager: Modal with emoji picker (emoji-mart), name input, color selector
- Date/Time Picker: Native-styled calendar with time slots

**Gamification Elements:**
- Reward Wheel: Large circular SVG spinner with ticket sections, center spin button
- Progress Bars: Gradient fills from 0-100% for installment rewards
- Point Counters: Large animated numbers with coin/ticket icons
- Buy Buttons: Prominent CTAs with point cost, instant visual feedback on purchase

**AI Chatbot:**
- Floating chat interface (bottom-right) or dedicated section
- Message bubbles: User (right-aligned, primary color), AI (left-aligned, surface color)
- Voice Input: Microphone button with recording animation
- Task Suggestions: Inline cards with "Add to Calendar" quick action

**Settings Panel:**
- Accordion sections for organization
- Dark/Light toggle: Animated switch with moon/sun icons
- Sound Effects: Audio preview buttons + upload/select interface
- Category Management: Sortable list with edit/delete actions

### E. Responsive Behavior

**Desktop (≥1024px):**
- Sidebar visible, dashboard 2-3 column grid
- Calendar: Week/month view with side panel for task details
- Rewards: Grid of 3-4 cards per row

**Tablet (768-1023px):**
- Collapsible sidebar with hamburger menu
- Dashboard: 2 column grid
- Calendar: Compact week view

**Mobile (<768px):**
- Bottom tab navigation (To-Do, Calendar, Wallet, Rewards, More)
- Dashboard: Single column, swipeable chart carousel
- Calendar: Day/list view with date picker
- Rewards: Vertical scroll list
- Chatbot: Full-screen overlay when active

### F. Interactions & Animations

**Micro-interactions:**
- Task completion: Checkmark animation + confetti burst + point counter increment
- Reward purchase: Coin/ticket fly animation to wallet counter
- Wheel spin: Smooth rotation with bounce-stop on result
- Chart updates: Smooth transitions (300ms ease-in-out) when data changes

**Sound Effects (Customizable):**
- Task validation: Satisfying "ding" (default: chime.mp3)
- Reward purchase: Cash register "cha-ching"
- Wheel spin: Clicking ticks + celebration on win
- Event creation: Subtle "pop" confirmation

**State Feedback:**
- Loading: Skeleton screens for dashboard, spinner for async actions
- Success: Green flash border + success icon
- Error: Red shake animation + error message toast
- Sync Status: Small animated icon (rotating arrows) when syncing with Google Drive

### G. Category Color System

**Implementation:**
- Each category has user-defined HSL color stored in database
- Color applied to: left border of task cards, chart segments, category badges, reward embeds
- Auto-contrast: Text color automatically adjusts (white/black) based on background luminosity
- Saved palette: Recent/favorite colors displayed as quick-select swatches

### H. Accessibility

**Must-Have Features:**
- Dark mode with proper contrast ratios (WCAG AA minimum)
- Keyboard navigation for all interactive elements
- Screen reader labels for icons and charts
- Focus indicators on all focusable elements
- Voice input transcription display for chatbot

### I. Images & Media

**No Hero Image Required** - This is a utility dashboard app
**Icon Usage:**
- Category emojis rendered at 24-32px throughout UI
- Reward emojis at 48-64px in cards and wheel
- Navigation icons from Heroicons at 20-24px

**Chart Graphics:**
- Use ApexCharts or Chart.js library for all visualizations
- Custom color theming based on category colors
- Emoji overlays on data points/segments

This gamified productivity app combines professional dashboard aesthetics with playful reward mechanics, creating an engaging yet functional experience that motivates users through visual feedback and point-based progression.