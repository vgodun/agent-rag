# Slack RAG Agent Frontend

React + TypeScript frontend for Slack RAG Agent management UI.

## Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable React components
│   │   ├── AgentListTable.tsx
│   │   ├── AgentCard.tsx
│   │   ├── CreateAgentForm.tsx
│   │   ├── EditAgentModal.tsx
│   │   ├── ChannelActivationList.tsx
│   │   └── ErrorDisplay.tsx
│   ├── pages/              # Page-level components
│   │   ├── AgentManagementPage.tsx
│   │   └── CreateAgentPage.tsx
│   ├── hooks/              # Custom React hooks
│   │   ├── useAgent.ts
│   │   ├── useAgentForm.ts
│   │   └── useChannelActivation.ts
│   ├── services/           # API clients and services
│   │   └── agentAPI.ts
│   ├── store/              # Zustand state management
│   │   ├── useAgentStore.ts
│   │   └── useChannelStore.ts
│   ├── styles/             # SCSS modules
│   │   ├── _variables.scss
│   │   ├── _mixins.scss
│   │   └── base.module.scss
│   ├── App.tsx
│   └── main.tsx
├── public/                 # Static assets
├── tests/                  # Component and integration tests
├── vite.config.ts          # Vite configuration
├── tsconfig.json           # TypeScript configuration
├── package.json            # Dependencies and scripts
├── .eslintrc.json          # ESLint configuration
├── .prettierrc.json        # Prettier configuration
└── README.md               # This file
```

## Setup Instructions

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Create .env file**:
   ```bash
   cp ../.env.example .env.local
   ```

   Configure environment variables:
   ```
   VITE_API_BASE_URL=http://localhost:8000
   VITE_API_TIMEOUT=30000
   ```

3. **Start development server**:
   ```bash
   npm run dev
   ```

   Frontend will be available at `http://localhost:5173`

## Available Scripts

### Development
```bash
npm run dev      # Start dev server with HMR
npm run build    # Build for production
npm run preview  # Preview production build locally
```

### Testing
```bash
npm run test           # Run all tests
npm run test:watch    # Run tests in watch mode
npm run test:ui       # Run tests with UI
npm run coverage      # Generate coverage report
```

### Code Quality
```bash
npm run lint       # Run ESLint
npm run lint:fix   # Fix ESLint issues
npm run format     # Format with Prettier
npm run format:check # Check formatting
npm run type-check # TypeScript type checking
```

## Component Architecture

### Design System (SCSS Modules)

- **_variables.scss**: Colors, spacing, typography, breakpoints
- **_mixins.scss**: Reusable SCSS mixins (flex, grid, responsive, focus)
- **base.module.scss**: Global base styles and resets

Each component has its own SCSS module (max 250 lines):
```scss
// ComponentName.module.scss
@import 'styles/_variables';
@import 'styles/_mixins';

.container {
  @include flex-between;
  padding: $spacing-md;
  background: white;
  border-radius: $border-radius-lg;
}

.title {
  font-size: $font-size-lg;
  font-weight: $font-weight-semibold;
  color: $text-primary;
}
```

### State Management (Zustand)

Centralized state stores for agents, channels, and forms:

```typescript
import { useAgentStore } from '@/store/useAgentStore';

function MyComponent() {
  const agents = useAgentStore((state) => state.agents);
  const fetchAgents = useAgentStore((state) => state.fetchAgents);
  
  useEffect(() => {
    fetchAgents();
  }, [fetchAgents]);
  
  return <div>{/* render agents */}</div>;
}
```

### Custom Hooks

Keep components presentational and extract logic to custom hooks:

```typescript
// hooks/useAgentForm.ts
export function useAgentForm(initialData?: Agent) {
  const [formData, setFormData] = useState(initialData || {});
  const [errors, setErrors] = useState({});
  
  const validateForm = () => { /* validation logic */ };
  const submit = () => { /* submit logic */ };
  
  return { formData, setFormData, errors, validateForm, submit };
}

// In component
function CreateAgentForm() {
  const { formData, setFormData, submit } = useAgentForm();
  return <form onSubmit={submit}>...</form>;
}
```

## Performance Targets

- **Bundle size**: < 300KB gzipped
- **Initial load**: < 3s (per SC-013)
- **Action response**: < 1s (per Constitution X)
- **Code splitting**: Separate chunk per page

## Accessibility

- WCAG 2.1 AA baseline
- Keyboard navigation (Tab, Enter, Escape)
- Focus management
- ARIA labels and roles
- Semantic HTML

## Code Style

### SOLID Principles

1. **Single Responsibility**: Each component/hook has one reason to change
2. **Open/Closed**: Components open for extension, closed for modification
3. **Liskov Substitution**: Components can be substituted without breaking
4. **Interface Segregation**: Props interfaces are minimal and focused
5. **Dependency Inversion**: Depend on abstractions, not implementations

### No Code Duplication

- Extract common logic to custom hooks
- Use composition over inheritance
- Create reusable utility functions

### File Size Limits

- Components: max 200 lines TypeScript
- SCSS modules: max 250 lines
- Files larger than this must be split

## Testing

Using Vitest (Vite-native test framework)

## Docker Setup

```bash
# Build image
docker build -t slack-rag-frontend:latest .

# Run container
docker run -p 3000:3000 slack-rag-frontend:latest
```

## Contributing

- Follow SOLID principles and TypeScript best practices
- Write tests for all new features
- Maintain accessibility (WCAG 2.1 AA)
- Keep components small and focused
- Use custom hooks to avoid duplication
- Format with Prettier, lint with ESLint

## License

See LICENSE file in repository root.

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
