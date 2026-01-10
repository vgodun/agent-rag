import { create } from 'zustand';

interface UiState {
  selectedAgentId?: string;
  isCreateModalOpen: boolean;
  isEditModalOpen: boolean;
  formData: Record<string, unknown>;
  formErrors: Record<string, string>;
}

interface UiActions {
  setSelectedAgentId: (id?: string) => void;
  openCreateModal: () => void;
  closeCreateModal: () => void;
  openEditModal: () => void;
  closeEditModal: () => void;
  setFormData: (data: Record<string, unknown>) => void;
  setFormErrors: (errors: Record<string, string>) => void;
}

export const useUiStore = create<UiState & UiActions>((set) => ({
  selectedAgentId: undefined,
  isCreateModalOpen: false,
  isEditModalOpen: false,
  formData: {},
  formErrors: {},
  setSelectedAgentId: (id) => set({ selectedAgentId: id }),
  openCreateModal: () => set({ isCreateModalOpen: true }),
  closeCreateModal: () => set({ isCreateModalOpen: false }),
  openEditModal: () => set({ isEditModalOpen: true }),
  closeEditModal: () => set({ isEditModalOpen: false }),
  setFormData: (data) => set({ formData: data }),
  setFormErrors: (errors) => set({ formErrors: errors }),
}));
