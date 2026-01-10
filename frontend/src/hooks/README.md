# Hooks Structure Guide

## Overview

Hooks are organized by component and domain. Each hook contains all business logic, state management, and side effects related to its component.

```
hooks/
├── agents/                           # Domain hooks (shared across components)
│   ├── useAgents.ts                 # RTK Query wrapper hooks
│   └── index.ts
├── AgentCreateForm/                 # Component-specific logic
│   ├── useAgentFormSubmit.ts
│   └── index.ts
├── AgentsList/
│   ├── useAgentsListLogic.ts
│   └── index.ts
├── AgentDetail/
│   ├── useAgentDetailLogic.ts
│   └── index.ts
├── CreateAgentButton/
│   ├── useCreateAgentButtonLogic.ts
│   └── index.ts
└── index.ts                        # Root exports
```

## Hook Types

### 1. Domain Hooks (`hooks/agents/`)

Shared hooks for data domain (agents). Wrap RTK Query and provide clean API.

```tsx
// hooks/agents/useAgents.ts
export const useAgents = () => {
  const { data, isLoading, error, refetch } = useListAgentsQuery({...});
  const [createAgent] = useCreateAgentMutation();
  
  return {
    agents: data?.items ?? [],
    isLoading, error,
    createAgent: async (data) => createAgent(data).unwrap()
  };
};
```

**Use in**: Multiple components that need agent data

### 2. Component Logic Hooks (`hooks/ComponentName/`)

Specific to one component. Combines domain hooks + local state management.

```tsx
// hooks/AgentsList/useAgentsListLogic.ts
export const useAgentsListLogic = () => {
  // Use domain hook
  const { agents, isLoading, error } = useAgents();
  
  // Use UI store
  const { selectedAgentId, setSelectedAgentId } = useUiStore(...);
  
  // Return component-ready data
  return {
    agents,
    isLoading, error,
    selectedAgentId,
    handleSelectAgent: (id) => setSelectedAgentId(id)
  };
};
```

**Use in**: Exactly one component

## Hook Structure Guidelines

### 1. Single Responsibility

Each hook should do ONE thing:
- ✅ `useAgentFormSubmit` - only form submission
- ✅ `useAgentsListLogic` - only list fetching + selection
- ✅ `useAgentDetailLogic` - only detail fetching + state
- ❌ Don't combine multiple concerns in one hook

### 2. Return Type

Always return a clear object with all needed values:

```tsx
export const useMyLogic = () => {
  // ... logic ...
  
  return {
    // Data
    data: ... ,
    isLoading: false,
    error: null,
    
    // State
    selectedId: '123',
    
    // Handlers
    handleSelect: (id) => { ... },
    handleSubmit: async (data) => { ... }
  };
};
```

### 3. Dependencies

Document dependencies clearly:

```tsx
export const useAgentsListLogic = () => {
  // Dependencies:
  // - RTK Query: useListAgentsQuery
  // - Zustand: useUiStore (for selection state)
  
  const { data } = useListAgentsQuery({...});
  const { selectedAgentId, setSelectedAgentId } = useUiStore(...);
  
  // ... rest of logic
};
```

### 4. No JSX, No Side Effects

Hooks contain only:
- State management (Zustand, RTK Query)
- Data fetching (RTK Query)
- Business logic (calculations, transformations)
- Event handlers (callbacks)

NOT:
- useEffect with side effects (should be in hooks for server calls)
- JSX or components
- Direct DOM manipulation

## Common Patterns

### Form Submission Hook

```tsx
// hooks/AgentCreateForm/useAgentFormSubmit.ts
export const useAgentFormSubmit = () => {
  const [createAgent] = useCreateAgentMutation();
  const { closeCreateModal } = useUiStore(...);
  const { setSelectedAgentId } = useUiStore(...);

  const onSubmit = useCallback(async (data: AgentFormData) => {
    try {
      const created = await createAgent(data).unwrap();
      setSelectedAgentId(created.id);
      closeCreateModal();
    } catch (error) {
      console.error('Error:', error);
    }
  }, [createAgent, closeCreateModal, setSelectedAgentId]);

  return { onSubmit };
};
```

### List Selection Hook

```tsx
// hooks/AgentsList/useAgentsListLogic.ts
export const useAgentsListLogic = () => {
  const { data, isLoading, error } = useListAgentsQuery({...});
  const { selectedAgentId, setSelectedAgentId } = useUiStore(...);

  return {
    agents: data?.items ?? [],
    isLoading, error,
    selectedAgentId,
    handleSelectAgent: useCallback(
      (id: string) => setSelectedAgentId(id),
      [setSelectedAgentId]
    )
  };
};
```

### Detail Fetch Hook

```tsx
// hooks/AgentDetail/useAgentDetailLogic.ts
export const useAgentDetailLogic = () => {
  const selectedAgentId = useUiStore(s => s.selectedAgentId);
  const { data, isLoading, error } = useGetAgentQuery(
    selectedAgentId as string,
    { skip: !selectedAgentId }
  );

  return {
    selectedAgentId,
    agent: data,
    isLoading, error
  };
};
```

### Modal State Hook

```tsx
// hooks/CreateAgentButton/useCreateAgentButtonLogic.ts
export const useCreateAgentButtonLogic = () => {
  const {
    isCreateModalOpen,
    openCreateModal,
    closeCreateModal
  } = useUiStore(...);

  return {
    isCreateModalOpen,
    openCreateModal,
    closeCreateModal
  };
};
```

## Best Practices

1. **Keep Hooks Small**: <50 lines ideal, max 100 lines
2. **Export Type**: Use `useCallback` for event handlers
3. **Memoize Selectors**: Use Zustand selectors efficiently
4. **Document Dependencies**: Comment what RTK/Zustand you use
5. **Test Separately**: Write unit tests for hooks, not just components
6. **Reuse Domain Hooks**: Build component hooks on top of domain hooks
7. **Clear Naming**: `use` prefix + descriptive name (e.g., `useAgentFormSubmit`)
8. **Single Return Object**: Return one object, not tuple like `useState`

## Testing Hooks

```tsx
// useAgentsListLogic.test.ts
import { renderHook, act } from '@testing-library/react';
import { useAgentsListLogic } from './useAgentsListLogic';

describe('useAgentsListLogic', () => {
  it('should load agents on mount', async () => {
    const { result } = renderHook(() => useAgentsListLogic());
    
    expect(result.current.isLoading).toBe(true);
    
    await waitFor(() => {
      expect(result.current.agents).toHaveLength(2);
    });
  });

  it('should update selected agent', () => {
    const { result } = renderHook(() => useAgentsListLogic());
    
    act(() => {
      result.current.handleSelectAgent('123');
    });
    
    expect(result.current.selectedAgentId).toBe('123');
  });
});
```

## Migration from Old Style

### Before (Logic in Component)
```tsx
const AgentsList = () => {
  const [agents, setAgents] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  
  useEffect(() => {
    fetchAgents().then(setAgents);
  }, []);
  
  return (...);
};
```

### After (Logic in Hook)
```tsx
// hooks/AgentsList/useAgentsListLogic.ts
export const useAgentsListLogic = () => {
  const { data } = useListAgentsQuery({...});
  const { selectedAgentId, setSelectedAgentId } = useUiStore(...);
  return { agents: data?.items, selectedAgentId, ...};
};

// components/AgentsList/AgentsList.tsx
const AgentsList = () => {
  const { agents, selectedAgentId, ...} = useAgentsListLogic();
  return (...);
};
```

## Summary

- ✅ **Domain hooks** in `hooks/agents/` - shared logic
- ✅ **Component hooks** in `hooks/ComponentName/` - component-specific
- ✅ **One hook per component** (max)
- ✅ **<50 lines ideal** - keep hooks focused
- ✅ **No JSX, no side effects** - pure logic
- ✅ **Well-tested** - unit test each hook
- ✅ **Components call hooks** - components stay clean
