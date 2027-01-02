# Frontend Architecture

## Overview

The Mental Health frontend is built with React, TypeScript, and Vite
as part of a monorepo containing the frontend, backend, and AI service.

The frontend follows the Feature-Sliced Design (FSD) architectural
methodology to improve maintainability, scalability, code organization,
and separation of responsibilities.

Architecture rules are automatically validated using Steiger.

## Architecture Goals

- Separate business logic from presentation.
- Establish predictable and consistent project structure.
- Reduce coupling between application modules.
- Prevent unauthorized dependencies between architectural layers.
- Provide controlled public APIs for reusable modules.
- Improve maintainability and developer onboarding.
- Enforce architectural consistency through automated CI checks.

## Project Structure

```text
frontend/
├── src/
│   ├── app/
│   ├── pages/
│   ├── widgets/
│   ├── features/
│   ├── entities/
│   ├── shared/
│   ├── assets/
│   ├── styles/
│   └── main.tsx
├── steiger.config.ts
├── vite.config.ts
└── package.json
```

The primary application structure consists of six FSD layers.

Static assets and global styles are currently maintained in
dedicated top-level directories.

## Architectural Layers

### App

Location: `src/app`

Responsible for application-level configuration and initialization.

Responsibilities:

- Redux store configuration.
- Application routing.
- Route protection.
- Global application composition.

Main segments:

- `app/store`
- `app/router`

The application entry point, `main.tsx`, initializes global styles,
internationalization, Redux Provider, and Google OAuth Provider.

### Pages

Location: `src/pages`

Contains application pages associated with routes.

Pages compose widgets, features, entities, and shared components
to implement complete user-facing screens.

Examples:

- `Home`
- `CatalogPage`
- `PsychologistProfile`
- `ClientCabinetPage`
- `SpecialistCabinet`
- `SpecialistProfileSettingsPage`
- `SignIn`
- `SignUp`

Page-specific components remain inside their respective page slices
unless they have a clear responsibility outside that page.

### Widgets

Location: `src/widgets`

Contains independent, reusable interface blocks that compose
business functionality and presentation.

Examples:

- `header`
- `footer`
- `ai-chat`
- `specialist-card`
- `specialist-profile-card`
- `specialist-profile-tabs`

Widgets may depend on lower architectural layers but should not
directly depend on other widget slices.

### Features

Location: `src/features`

Contains user-facing actions and business workflows.

Examples:

- `ai-chat` — AI conversation and specialist recommendations.
- `book-session` — session booking and booking recovery workflows.
- `edit-avatar` — user avatar editing.

Features can contain UI components, API integrations, state management,
hooks, and business logic related to their functionality.

### Entities

Location: `src/entities`

Contains application business entities, their models,
API integrations, and related state.

Current entities:

- `client`
- `specialist`
- `review`

Entities represent business-domain concepts and provide reusable
functionality to higher architectural layers.

### Shared

Location: `src/shared`

Contains reusable infrastructure and functionality that should not
depend on higher architectural layers.

Main segments:

- `shared/api` — API infrastructure, authentication, and shared types.
- `shared/ui` — reusable UI components.
- `shared/lib` — utility functions and reusable hooks.
- `shared/i18n` — internationalization configuration and translations.

Examples of shared UI components:

- Button
- Avatar
- Modal
- Search
- Skeleton
- TimeSlot
- FormField

Shared components should remain independent of specific application
features and business workflows.

## Dependency Rules

Dependencies follow a top-down architectural direction:

```text
app
 ↓
pages
 ↓
widgets
 ↓
features
 ↓
entities
 ↓
shared
```

A module may import modules from lower architectural layers.

For example, a page may import a widget, feature, entity,
or shared component directly.

General rules:

- Lower layers must not import higher layers.
- Separate slices on the same layer must not directly depend
  on each other.
- Imports between slices must respect their public APIs.
- Internal imports within the same slice should use relative paths.
- The `@/` alias should be used for imports across slice boundaries.

## Public API

Each slice exposes its externally accessible functionality
through a public API, typically an `index.ts` file.

For the Shared layer, public APIs are organized around segments
and reusable component modules.

Only functionality required by external consumers should
be exported.

Correct:

```typescript
import { useGetPsychologistByIdQuery } from '@/entities/specialist'
```

Incorrect:

```typescript
import { useGetPsychologistByIdQuery } from '@/entities/specialist/api/psychologistsApi.ts'
```

Public APIs encapsulate implementation details and allow
internal modules to be reorganized without affecting external consumers.

## Component Composition

Independent widgets should be composed by higher architectural layers.

For example, the AI Chat widget displays recommended specialist cards
without directly importing the Specialist Card widget.

The page provides the card component through props:

```tsx
<AiChat SpecialistCard={SpecialistCard} />
```

This keeps widget slices independent while allowing existing
components to be reused.

## State Management

Global state is managed using Redux Toolkit.

Server-state management, API requests, and caching
are implemented using RTK Query.

The root store is configured in `app/store`, while feature-specific
reducers and selectors are maintained in their corresponding slices.

Examples:

- AI Chat state — `features/ai-chat`.
- Booking state — `features/book-session`.
- Specialist profile state — `entities/specialist`.
- Authentication state — `shared/api`.

Lower architectural layers must not depend directly
on application-level store implementation.

## Modal Management

Global modals are managed through a centralized Redux slice
and rendered by a single ModalRoot.

### Structure

```text
shared/model/modal/
├── index.ts
├── modalTypes.ts
├── modalSlice.ts
├── modalSelectors.ts
└── modalSlice.test.ts

app/router/modals/
├── ModalRoot.tsx
└── modalRegistry.tsx
```

### Architecture

- Modal identifiers and payloads are strongly typed.
- Redux state contains only serializable data.
- ModalRoot renders registered modal components.
- Only one managed modal is active at a time.
- Pending modals are opened after the active modal exits.
- Business logic remains within the corresponding FSD slices.
- Local component-specific dialogs may retain local state.

### Lifecycle

1. `openModal` requests a modal.
2. `closeModal` initiates its closing lifecycle.
3. `modalExited` clears the active modal or activates
   the pending modal.

### Registered Modals

- `legalDocument`
- `sessionDetails`
- `cancelSession`
- `bookingSlots`
- `resumeBooking`

BookingModalProvider remains responsible for booking data,
polling, booking recovery, and payment redirection.

### Usage

```tsx
dispatch(
    openModal({
        type: 'legalDocument',
        props: { documentKey: 'privacy' },
    }),
)
```

### Testing

Modal state transitions are covered by Vitest unit tests.

```bash
npm run test
```

## Segments

Slices may contain segments based on their responsibilities:

- `ui` — React components and associated styles.
- `model` — state, selectors, hooks, and business models.
- `api` — API requests and endpoint definitions.
- `lib` — internal utilities and helper functions.
- `config` — module-specific configuration, where required.

Segments should describe the purpose of their contents
rather than only their technical format.

Only segments required by a particular slice should be created.

## Architecture Validation

Architectural consistency is validated using Steiger and
`@feature-sliced/steiger-plugin`.

Run architecture validation locally:

```bash
npm run lint:fsd
```

Run automatic fixes for supported violations:

```bash
npm run lint:fsd:fix
```

The Steiger configuration is located in:

```text
frontend/steiger.config.ts
```

The recommended FSD rules are enabled.

A scoped exception disables `fsd/segments-by-purpose`
for `src/app/store/**` to preserve the Redux store segment name.

Architecture validation is also integrated into GitHub Actions
as a required-to-pass step of the frontend CI job.


## Frontend Quality Gates

Husky and lint-staged enforce local code quality checks.

### Pre-commit

- ESLint checks and fixes staged TypeScript files.
- Prettier formats supported staged frontend files.

### Pre-push

- ESLint
- Steiger
- Vitest
- Production build

Run all checks manually from the frontend directory:

```bash
npm run check
```

Git hooks are configured automatically during dependency
installation through the prepare script.

CI runs validation independently of local Git hooks.
Husky is disabled in CI and Docker build environments.

## Adding New Functionality

When introducing new functionality:

1. Identify its business responsibility.
2. Determine the appropriate architectural layer.
3. Reuse existing slices and shared components where appropriate.
4. Keep implementation details inside the corresponding slice.
5. Export external functionality through the public API.
6. Validate architectural dependencies.
7. Run linting and production build checks before submitting changes.

```bash
npm run lint
npm run lint:fsd
npm run build
npm run test
```

## Architecture Maintenance

Architectural changes should preserve existing application behavior
and avoid unnecessary complexity.

Feature-Sliced Design provides structural guidelines, while
Steiger automatically validates selected architectural rules.

Passing architecture validation does not replace functional testing,
code review, or engineering judgment.

Significant architectural decisions and exceptions should
be documented and reviewed by the development team.

## References

- [Feature-Sliced Design](https://feature-sliced.design/)
- [Steiger](https://github.com/feature-sliced/steiger)
- [Redux Toolkit](https://redux-toolkit.js.org/)
