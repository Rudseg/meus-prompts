# AI Development Rules for Rudseg OS

This document outlines the technical stack and development conventions for this project. Following these rules ensures consistency, maintainability, and adherence to the project's architecture.

## Tech Stack Overview

This is a modern web application built with the following technologies:

-   **Framework**: React 19 with TypeScript for a robust, type-safe frontend.
-   **Build System**: Vite for an extremely fast development server and optimized builds.
-   **Routing**: `react-router-dom` is used for all client-side navigation and URL management.
-   **Styling**: Tailwind CSS is the exclusive choice for utility-first styling.
-   **Component Library**: Pre-installed `shadcn/ui` components are the primary source for UI elements.
-   **Icons**: `lucide-react` provides a comprehensive and consistent set of icons.
-   **Data Visualization**: `recharts` is used for creating all charts and graphs.
-   **State Management**: React's built-in Context API (`DataContext.tsx`) manages all shared application state.
-   **Mapping**: Leaflet.js is used for all interactive map features.
-   **AI Integration**: The Google Gemini API, via the `@google/genai` package, powers intelligent features.

## Library Usage Rules

To maintain a clean and simple codebase, adhere to the following library-specific rules:

### 1. UI and Components

-   **`shadcn/ui`**: **ALWAYS** prioritize using pre-installed `shadcn/ui` components for UI elements (Buttons, Inputs, Cards, Dialogs, etc.).
-   **Custom Components**: If a suitable `shadcn/ui` component does not exist, create a new, small, single-purpose component in `src/components/`. Style it exclusively with Tailwind CSS.
-   **Icons (`lucide-react`)**: **ONLY** use icons from `lucide-react`. Do not introduce any other icon libraries.

### 2. Styling

-   **Tailwind CSS**: All styling **MUST** be done with Tailwind CSS utility classes. Do not write custom CSS files or use inline `style` attributes unless it's for a dynamic property that cannot be handled by classes.

### 3. Routing

-   **`react-router-dom`**: All routes **MUST** be defined within `src/App.tsx`. Use the `<Link>` component for navigation links and the `useNavigate` hook for programmatic navigation.

### 4. State Management

-   **React Context (`DataContext.tsx`)**: All global application state (e.g., orders, clients, current user) **MUST** be managed through the existing `DataContext`.
-   **`useData()` Hook**: Access and modify global state **ONLY** through the `useData()` hook. Do not introduce other state management libraries like Redux, Zustand, or MobX.

### 5. Data Visualization

-   **`recharts`**: Any data charts or graphs required in the application **MUST** be built using the `recharts` library.

### 6. Maps

-   **Leaflet.js**: All map functionalities **MUST** be implemented using the Leaflet.js library, which is available globally as `window.L`.

### 7. API Calls

-   **`fetch` API**: For any external API calls (like the Gemini API), use the browser's native `fetch` API. Do not add external libraries like `axios`.

### 8. File Structure

-   **Pages**: All page-level components go into `src/pages/`.
-   **Components**: All reusable, non-page components go into `src/components/`.
-   **Types**: All TypeScript types and interfaces belong in `src/types.ts`.
-   **Constants**: All mock data, enums, and constants belong in `src/constants.ts`.