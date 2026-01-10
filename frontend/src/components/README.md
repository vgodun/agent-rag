# Component Structure Guide

## Architecture

Each component follows a clean, modular structure with separated concerns:

```
ComponentName/
├── ComponentName.tsx           # Pure presentation component (JSX only)
├── ComponentName.module.scss   # Scoped styles
├── types.ts                    # TypeScript types/interfaces
├── schema.ts                   # Validation schemas (Yup/Zod)
└── index.ts                    # Exports
```

## File Responsibilities

### `ComponentName.tsx`
- **Only JSX/React markup** - no business logic
- Receives all state/handlers from props (via custom hooks)
- Handles only UI rendering and event delegation
- Example:
  ```tsx
  const AgentsList = () => {
    const { agents, isLoading, error, selectedAgentId, handleSelectAgent } = useAgentsListLogic();
    
    return (
      <div className={styles.container}>
        {isLoading && <span>Loading...</span>}
        {agents.map(agent => (
          <button onClick={() => handleSelectAgent(agent.id)}>
            {agent.name}
          </button>
        ))}
      </div>
    );
  };
  ```

### `ComponentName.module.scss`
- Scoped CSS Modules for component styling
- No global styles or inline style attributes
- Import design tokens from `src/styles/_variables.scss`
- Example:
  ```scss
  @import '../../styles/variables';
  
  .container {
    display: flex;
    gap: $spacing-md;
    padding: $spacing-lg;
  }
  ```

### `types.ts`
- All TypeScript interfaces and types for this component
- Define component prop interfaces
- Define data structures used by the component
- Example:
  ```tsx
  export interface AgentFormData {
    name: string;
    type: 'custom' | 'template';
    configText: string;
  }
  
  export interface AgentFormProps {
    onSubmit?: (data: AgentFormData) => Promise<void>;
  }
  ```

### `schema.ts`
- Yup or Zod validation schemas
- Used by form validation (react-hook-form + yupResolver)
- For read-only components (lists, details), export `null`
- Example:
  ```tsx
  import * as yup from 'yup';
  
  export const agentFormSchema = yup.object({
    name: yup.string().required('Name is required').max(128),
    type: yup.string().oneOf(['custom', 'template']).required(),
    configText: yup.string().test('is-json', 'Must be valid JSON', ...),
  });
  ```

### `index.ts`
- Export component with both default and named exports
- Export types from `types.ts`
- Export schema from `schema.ts`
- Example:
  ```tsx
  export { default } from './AgentCreateForm';
  export { default as AgentCreateForm } from './AgentCreateForm';
  export type { AgentFormData } from './types';
  export { agentFormSchema } from './schema';
  ```

## Business Logic Location

All business logic lives in **custom hooks** in `src/hooks/ComponentName/`:

```
hooks/
├── ComponentName/
│   ├── useComponentNameLogic.ts   # All state management, API calls, handlers
│   └── index.ts
```

Example hook:
```tsx
// hooks/AgentsList/useAgentsListLogic.ts
export const useAgentsListLogic = () => {
  const { data, isLoading, error } = useListAgentsQuery({...});
  const setSelectedAgentId = useUiStore(s => s.setSelectedAgentId);
  const selectedAgentId = useUiStore(s => s.selectedAgentId);

  return {
    agents: data?.items ?? [],
    isLoading, error,
    selectedAgentId,
    handleSelectAgent: (id: string) => setSelectedAgentId(id)
  };
};
```

## Component Rules (SOLID Principles)

1. **Single Responsibility**: Component only renders UI
2. **No Business Logic**: All logic in hooks
3. **No Side Effects**: useEffect calls in hooks, not components
4. **Type Safe**: Use types.ts for all interfaces
5. **Validated**: Use schema.ts for form validation
6. **Testable**: Pure components are easy to test
7. **Reusable**: Hooks can be used by multiple components
8. **Organized**: Related files in same folder

## Example Component Breakdown

### AgentCreateForm
```
components/AgentCreateForm/
├── AgentCreateForm.tsx           # Form JSX
├── AgentCreateForm.module.scss   # Form styles
├── types.ts                      # AgentFormData interface
├── schema.ts                     # Yup validation schema
└── index.ts
```

```
hooks/AgentCreateForm/
├── useAgentFormSubmit.ts        # Handle form submission, API call
└── index.ts
```

### AgentsList
```
components/AgentsList/
├── AgentsList.tsx               # List JSX
├── AgentsList.module.scss       # List styles
├── types.ts                     # Agent interface
├── schema.ts                    # (null for read-only)
└── index.ts
```

```
hooks/AgentsList/
├── useAgentsListLogic.ts        # Fetch agents, manage selection
└── index.ts
```

## Import Pattern

In components, always import from hooks:

```tsx
import { useAgentsListLogic } from '../../hooks/AgentsList';
import type { AgentsListProps } from './types';
import { agentsListSchema } from './schema';
```

## Testing Strategy

Since components are pure (only JSX), test the hooks:

```tsx
// useAgentsListLogic.test.ts
describe('useAgentsListLogic', () => {
  test('should return agents from query', () => {
    const { result } = renderHook(() => useAgentsListLogic());
    expect(result.current.agents).toEqual([...]);
  });

  test('should handle agent selection', () => {
    const { result } = renderHook(() => useAgentsListLogic());
    act(() => result.current.handleSelectAgent('123'));
    expect(result.current.selectedAgentId).toBe('123');
  });
});

// AgentsList.test.tsx - just props rendering
describe('AgentsList', () => {
  test('should render agents list', () => {
    render(<AgentsList />);
    expect(screen.getByText('Agent Name')).toBeInTheDocument();
  });
});
```

## Summary

- ✅ **Component** = Pure JSX, no logic
- ✅ **Hook** = All business logic and state
- ✅ **types.ts** = All TypeScript interfaces
- ✅ **schema.ts** = All validation rules
- ✅ **module.scss** = All styles
- ✅ **Clean, testable, reusable architecture**
