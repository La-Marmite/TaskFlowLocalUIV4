# TaskFlow - Task Management Application

## Overview
TaskFlow is a comprehensive task management application designed to boost productivity and motivation through gamification. It integrates core functionalities such as task management, calendar scheduling, rich-text note-taking, and a rewards system. The application aims to provide a holistic solution for personal organization and habit formation, incorporating elements like human stats tracking (XP, level, sleep, medication, debts) to offer a more engaging user experience. The project's ambition is to provide a highly customizable and engaging platform for personal productivity, with a strong focus on data visualization and user experience.

## User Preferences
- **Consolidated Filter UI**: Prefer single filter button with popover containing hierarchical category/subcategory options (like Notes section) rather than separate filter buttons for each level.

## System Architecture
TaskFlow is built as a full-stack application using a modern web technology stack.

**Frontend:**
- Developed with React 18, Vite, and TailwindCSS for a responsive and modern UI.
- Radix UI provides accessible and unstyled components.
- TipTap Editor is used for rich text editing.
- **UI/UX Decisions**:
    - Consistent styling for selected calendar days.
    - Uniform height for reward cards with stock display.
    - Consolidated and hierarchical filter popovers.
    - Redesigned media controls with a three-dot menu.
    - Note cards structured with timestamps at the bottom.
    - Task card controls feature separate calendar and three-dot action menus.
    - Dynamic color gradient in calendar cells reflecting task completion percentage.
    - Full responsiveness across mobile, tablet, and desktop, with a `xs: 400px` Tailwind breakpoint and mobile-first approach. All interactive elements meet minimum 36px touch targets.
    - **Calendar Section Blocks**: Height limited to 490px (~7 embeds) with internal scroll. Lock button (🔒/🔓) to prevent scroll interference on mobile. To-Do List block now has filter popover with point type, category, and subcategory options (similar to Tasks Done block).

**Backend:**
- Powered by Express and Node.js 20, providing a robust API layer.
- All API routes are prefixed with `/api/`.
- Authentication is handled using Passport.js with a local strategy.
- Real-time features are supported via WebSockets.

**Database:**
- PostgreSQL is used as the relational database.
- Drizzle ORM manages the database schema and interactions, enabling type-safe queries and migrations.

**Core Features Implementation:**
- **Calendar**: Event scheduling with timer functionality and dynamic color-coding.
- **Tasks**: To-do lists with categories, subcategories, and a point system. Task editing and assignment.
- **Notes**: Rich text editor with file attachments and a restructured card layout.
- **Rewards**: Gamification system with tickets/coins and a streamlined reward card stock display.
- **Dashboard**:
  - Human stats tracking (XP, level, sleep, medication, debts).
  - **Dynamic Chart System**: Configuration-driven architecture supporting 12 data sources (Tasks, XP stats, Sleep sessions, Medications, Rewards Won, etc.) and 11 chart types organized in 4 categories:
    - **Temporel** (Time-based): Line, Area, Bar, Heatmap
    - **Distribution**: Pie, Treemap, Sunburst
    - **Comparatif** (Comparative): Radar, Scatter
    - **Indicateurs** (Indicators): Gauge, Funnel
  - Features include backend/frontend contract for canonical data keys, security through named query catalogs and sandboxed expression evaluation, a transform pipeline (groupBy, aggregations, formulas), and flexible field mappings. The system includes an intuitive 3-step Chart Wizard for creation, supporting multiple data sources per chart, dynamic filters, and real-time preview functionality.
    - **Automatic Metadata Derivation**: Chart labels, units, and legends are auto-derived from chartDataConfig based on the selected data source and aggregation type. Display options in the wizard are simplified to UI-only parameters (color, label rotation, preview) while metadata is dynamically resolved.
    - **Dynamic Label Resolution**: Foreign key IDs and enumerated values are automatically resolved to human-readable names across ALL data sources. The ChartResolver fetches dynamic lookups (categories, subcategories, medicationTypes, doseOptions, rewards) based on the chart's data sources. The frontend's translateValue() function uses a multi-layer resolution: 1) Backend resolvedLookups for dynamic IDs, 2) Static filter options from chartDataConfig, 3) Common translations for enums (status, pointType, transaction type/source, debt type/status), 4) UUID truncation fallback. Supported sources: tasks, notes, calendar_events, wallet_transactions, medications, debts, rewards, rewards_won, sleep_sessions, xp_stats.
    - **Auto-Normalization**: Multi-source charts (line, area, radar, scatter) automatically normalize values to 0-100 scale when data ranges exceed 100, enabling cross-source comparisons with original values preserved.
- **Medication Management**: Enhanced editing dialog for medication types with optional category/subcategory classification.
- **Prises (Medication Intakes)**: 
  - Prises function as task-like entities that can be scheduled, assigned, and validated similarly to regular tasks.
  - Calendar button on each prise in MedicationsBlock allows scheduling directly to calendar.
  - AssignedBlock displays prises alongside regular tasks with unified filtering (event type, point type, category, subcategory, medication type).
  - TasksOverBlock (Tasks Done) aggregates validated prises with completed tasks, supporting the same unified filtering system.
  - Filter popovers for both blocks include medication type selection when "Prise" or "Tous" event type is selected.
- **Timer System**:
  - Tasks and Prises support optional timer functionality (hasTimer boolean field).
  - Tasks default to timer enabled (hasTimer=true), medications default to timer disabled (hasTimer=false).
  - Timer checkbox available in CreateTaskDialog and CreateMedicationDialog for customization at creation.
  - TaskCard and EventCard components conditionally show/hide timer controls based on hasTimer prop.
  - Backward compatibility maintained: existing entries without hasTimer default to showing timer.
- **Data Export**: Streamlined export options for notes.

## External Dependencies
- **PostgreSQL**: Primary database.
- **Drizzle ORM**: ORM for database interaction.
- **Passport.js**: Authentication middleware.
- **WebSockets (ws)**: Real-time communication.
- **React**: Frontend library.
- **Vite**: Build tool.
- **TailwindCSS**: CSS framework.
- **Radix UI**: Component library.
- **TipTap Editor**: Rich text editor.