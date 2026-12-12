# Welfora — Academic Syllabus & Architecture Guide

This comprehensive reference document maps every academic syllabus topic directly to the implementation within the **Welfora** codebase, along with a structured 10-minute presentation and viva response guide for a 4-member team.

---

## 1. Syllabus Topic to Codebase Mapping

| Syllabus Topic | Concepts Covered | Codebase Implementation (Files & Lines) |
| :--- | :--- | :--- |
| **HTML, CSS, JS & DOM Manipulation** | Semantic landmarks, accessible attributes, document lifecycle, DOM manipulation | `src/components/Layout.jsx`<br>`src/components/SchemeModal.jsx` (Keyboard event listeners & focus)<br>`src/App.css` (Vanilla CSS design system, CSS variables) |
| **React Fundamentals** | Functional components, JSX, props, state, effects, component composition | `src/components/SchemeCard.jsx`<br>`src/components/Metric.jsx`<br>`src/components/QuickStat.jsx` |
| **React Router (SPA)** | Multi-page client-side SPA, declarative `<Routes>`, `<Route>`, `<NavLink>`, `<Outlet>`, dynamic params (`:id`), programmatic navigation | `src/App.jsx` (Declarative router)<br>`src/components/Layout.jsx` (`<Outlet />` shell)<br>`src/components/ProtectedRoute.jsx` (Route guarding)<br>`src/components/Sidebar.jsx` (`<NavLink>` active states)<br>`src/pages/SchemeDetailPage.jsx` (`useParams` for `/scheme/:id`) |
| **Code Splitting & Suspense** | Optimizing bundle size, dynamic chunk loading with `React.lazy` | `src/App.jsx` (`lazy()` imports for heavy pages)<br>`src/components/Layout.jsx` (`<Suspense fallback={...}>`) |
| **State Architecture & Zustand** | Centralized global store, selector-based subscription, immutable state updates, persistence | `src/store/useWelforaStore.js` (Zustand store for catalog, user session, application tracking)<br>`src/pages/SavedSchemesPage.jsx` (`useWelforaStore(s => s.saved)`) |
| **Context API (Global vs Local State)** | Scoped context providers for cross-cutting UI concerns, preventing prop-drilling | `src/context/ThemeContext.jsx` (Dark/light mode sync)<br>`src/context/NotificationContext.jsx` (Toasts & alert channels)<br>`src/context/WelforaContext.jsx` (Unified Facade Hook) |
| **Async State & Error Handling** | Asynchronous lifecycle (`loading`, `error`, `retry`), loading banners, retry mechanisms | `src/store/useWelforaStore.js` (`loadSchemes`, `simulateApiError`)<br>`src/services/schemeService.js` (Catalog fetch)<br>`src/pages/Dashboard.jsx` (`apiLoading`, `apiError` retry banner)<br>`src/pages/AssistantPage.jsx` (Gemini API & retry flow) |
| **Backend API Proxy** | Node.js proxy server, environment isolation, CORS handling, API key protection | `server.js` (Node HTTP server & SPA fallback router)<br>`server/geminiService.js` (Secure Gemini API proxy)<br>`api/chat.js` (Vercel serverless function)<br>`.env.example` (Safe environment template) |
| **Form Handling & Validation** | Controlled inputs, validation strategies (onBlur, real-time, submit), reusable form components | `src/utils/validators.js` (Pure field validators)<br>`src/components/forms/InputField.jsx`, `PasswordField.jsx`, `SelectField.jsx`<br>`src/components/AuthScreen.jsx` & `src/pages/EligibilityPage.jsx` |
| **UI Patterns, Search, Pagination, Infinite Scroll & CRUD** | Modals, tabs, dropdowns, toast notifications, debounced search, pagination, `IntersectionObserver` infinite scroll, full CRUD tracker | `src/components/Topbar.jsx` (Dropdown menu)<br>`src/pages/ExplorePage.jsx` (Search/filter/sort, debounce, pagination & infinite scroll)<br>`src/pages/SavedSchemesPage.jsx` (Tabs & full CRUD Application Tracker) |

---

## 2. 10-Minute Team Presentation & Viva Guide (4 Members)

### **Member 1: Introduction, SPA Architecture & Routing (2.5 mins)**
* **Role:** Sets the stage, introduces the real-world problem, and walks through the multi-page single-page application structure.
* **Key Demo Points:**
  1. Start on the login screen (`/login`). Explain that Welfora bridges the digital divide for Indian welfare schemes.
  2. Log in using Demo credentials. Point out the onboarding personalization screen.
  3. Show how clicking sidebar items updates the URL (`/`, `/explore`, `/recommended`, `/saved`, `/deadlines`) instantly without full-page reloads.
* **Code to Highlight:**
  - `src/App.jsx`: Show `<BrowserRouter>`, `<Routes>`, and code-splitting with `React.lazy()`.
  - `src/components/Layout.jsx`: Explain how the persistent shell uses `<Outlet />` to render child routes.
  - `src/components/ProtectedRoute.jsx`: Explain route guarding (`<Navigate to="/login" replace />`).
  - `src/pages/SchemeDetailPage.jsx`: Show `useParams()` extracting the scheme `:id` for shareable URLs.
* **Expected Viva Questions:**
  - *Q: Why use client-side routing instead of standard multi-page HTML?*
    - **A:** It avoids redundant page reloads, preserves application state in memory, and provides an app-like user experience.
  - *Q: How does `React.lazy` improve performance?*
    - **A:** It splits the JavaScript bundle into smaller chunks that are fetched on-demand only when the user navigates to that route, reducing initial page load time.

---

### **Member 2: State Architecture — Zustand & Context API (2.5 mins)**
* **Role:** Explains how global state, scoped context, and local state are cleanly separated.
* **Key Demo Points:**
  1. Click the Heart icon on any scheme on the Dashboard or Explore page.
  2. Navigate to `/saved` to show that the saved list updated instantly across all pages.
  3. Toggle between Dark and Light mode from the sidebar or settings.
* **Code to Highlight:**
  - `src/store/useWelforaStore.js`: Explain the Zustand store. Highlight that Zustand operates outside the React component tree and doesn't require boilerplate reducers or context wrappers.
  - `src/pages/SavedSchemesPage.jsx`: Show `const saved = useWelforaStore(state => state.saved)`. Explain how Zustand selectors prevent unnecessary re-renders.
  - `src/context/ThemeContext.jsx` & `src/context/NotificationContext.jsx`: Explain why Context API was chosen for cross-cutting UI concerns (Theme and Toasts) while Zustand handles large data entities.
  - `src/context/WelforaContext.jsx`: Explain the **Facade Pattern** used to aggregate Zustand and Context for backward compatibility.
* **Expected Viva Questions:**
  - *Q: Why use Zustand over Context API for the scheme catalog and user profile?*
    - **A:** When a Context value changes, every component consuming that context re-renders unless memoized. Zustand allows selector subscriptions (`state => state.saved`), re-rendering only when the selected slice changes.
  - *Q: When would you use local state (`useState`) instead of global state?*
    - **A:** For UI state that only matters to a single component and doesn't need to persist across page transitions, such as modal open/close flags, dropdown toggles, or active tab indices.

---

### **Member 3: Asynchronous State, Loading/Errors & Backend Proxy (2.5 mins)**
* **Role:** Demonstrates how Welfora handles network requests, async lifecycles, and backend isolation.
* **Key Demo Points:**
  1. Open `/settings` and click "Simulate API Error". Point out the warning banner with the "Retry" button.
  2. Click "Retry" to show clean recovery without refreshing the browser.
  3. Open `/chatbot` (Welfora Assistant) and demonstrate a prompt query.
* **Code to Highlight:**
  - `src/store/useWelforaStore.js` (`loadSchemes`, `apiLoading`, `apiError`) & `src/services/schemeService.js`.
  - `server.js`, `api/chat.js`, & `server/geminiService.js`: Explain why the Gemini AI API is accessed via a backend proxy rather than directly from the frontend.
  - Mention API key security (`.env` is never exposed to the client browser) and server-side input validation.
* **Expected Viva Questions:**
  - *Q: What are the risks of calling AI APIs directly from client-side React code?*
    - **A:** The private API key would be visible in client network bundles, allowing attackers to steal quota. A backend proxy keeps keys secure on the server.
  - *Q: How do you prevent memory leaks when an async request resolves after a component unmounts?*
    - **A:** Using cancellation flags, `AbortController.signal`, or checking component mount status in cleanup functions of `useEffect`.

---

### **Member 4: Form Handling, Validation & Accessibility (2.5 mins)**
* **Role:** Demonstrates the interactive forms, reusable inputs, validation rules, and accessibility features.
* **Key Demo Points:**
  1. Open `/login` (Sign Up / Log In) or `/eligibility` (Eligibility Guide).
  2. Submit with empty or invalid inputs to trigger validation alerts.
  3. Correct the fields and submit to see instant validation recovery and profile matching.
* **Code to Highlight:**
  - `src/components/AuthScreen.jsx` & `src/utils/validators.js`: Explain controlled inputs, `touched` tracking, `onBlur` and submit validation.
  - `src/components/forms/InputField.jsx`, `PasswordField.jsx`, `SelectField.jsx`: Highlight accessibility attributes:
    - `<label htmlFor="...">` for screen readers.
    - `aria-invalid={true}` on invalid fields.
    - `aria-describedby` pointing to error and helper text elements.
  - Focus trapping and Escape key closing in `src/components/SchemeModal.jsx`.
* **Expected Viva Questions:**
  - *Q: What is the difference between controlled and uncontrolled inputs in React?*
    - **A:** In controlled inputs, the input's current value is driven by React state (`value={state}` and `onChange={setState}`), making validation and conditional rendering instantaneous. Uncontrolled inputs rely on the DOM itself via `ref`.
  - *Q: Why is onBlur validation preferred over onChange-only validation?*
    - **A:** Validating immediately on the first keystroke shows premature errors before the user has finished typing. `onBlur` ensures errors only appear after the user interacts with and leaves the field.

---

## 3. Verification & Compliance Checklist

- [x] **0 ESLint Errors:** Verified with `npm run lint`.
- [x] **0 Build Errors:** Verified with `npm run build` (Clean Vite bundle with chunks for lazy routes).
- [x] **Zero Visual Regression:** Design system, CSS variables, and layout aesthetics preserved.
- [x] **Preserved Data:** All records in `src/data/schemes.js`, `categories.js`, and `notifications.js` unchanged.
- [x] **Environment Security:** `.env` files protected; template documented in `.env.example`.
- [x] **Educational Inline Comments:** Present in all refactored hooks, stores, and components.

---

## 4. CE-3 Syllabus Additions (Testing, Optimization & Deployment)

| CE-3 Topic | Concepts Covered | Codebase Implementation |
| :--- | :--- | :--- |
| **Testing Basics (Jest & React Testing Library)** | JSDOM test environment, Babel JSX + `import.meta.env` transform, `@testing-library/jest-dom` matchers | `jest.config.cjs`<br>`babel.config.cjs`<br>`src/tests/setupTests.js` |
| **Unit, Integration & UI Tests** | Pure utility tests, login/signup validation & localStorage flow tests, tested dashboard component set, error boundary & footer tests | `src/utils/__tests__/validators.test.js`<br>`src/utils/__tests__/schemeUtils.test.js`<br>`src/components/__tests__/AuthScreen.test.jsx`<br>`src/components/__tests__/DashboardComponents.test.jsx`<br>`src/pages/__tests__/Dashboard.test.jsx` |
| **Performance Optimization & Re-render Control** | `React.memo` on leaf components, `useMemo`/`useCallback` in pages and providers, Zustand slice selector isolation | `src/context/WelforaContext.jsx`<br>`src/context/ThemeContext.jsx`<br>`src/context/NotificationContext.jsx`<br>`src/components/Metric.jsx`, `QuickStat.jsx`, `SchemeCard.jsx`, `Empty.jsx`, `PageTitle.jsx`, `Footer.jsx`<br>`src/pages/Dashboard.jsx`, `ExplorePage.jsx`, `SavedSchemesPage.jsx` |
| **Lazy Loading & Code Splitting** | `React.lazy` dynamic imports for secondary routes, `<Suspense>` fallback, Vite `manualChunks` vendor splitting | `src/App.jsx`<br>`src/components/Layout.jsx`<br>`vite.config.js` |
| **Production Best Practices** | Route-scoped `ErrorBoundary` fault isolation, semantic landmarks, persistent institutional footer with helpline & non-linked social icons | `src/components/ErrorBoundary.jsx`<br>`src/components/Footer.jsx`<br>`src/components/Icons.jsx`, `SchemeIcon.jsx` |
| **Environment Variables & Deployment** | Validated `VITE_*` client config vs server-only `GEMINI_API_KEY`, Vercel serverless `/api/chat`, Netlify SPA redirect rules | `src/config/env.js`<br>`.env.example`<br>`api/chat.js`<br>`vercel.json`, `netlify.toml` |
