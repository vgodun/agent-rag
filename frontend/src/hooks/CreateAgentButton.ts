import { useUiStore } from '../store/ui';

export const useCreateAgentButtonLogic = () => {
  const { isCreateModalOpen, openCreateModal, closeCreateModal } = useUiStore();
  
  return {
    isCreateOpen: isCreateModalOpen,
    openCreateModal,
    closeCreateModal,
  };
};
