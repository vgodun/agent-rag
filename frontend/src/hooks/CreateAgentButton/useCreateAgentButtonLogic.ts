import { useUiStore } from '../../store/ui';

export const useCreateAgentButtonLogic = () => {
  const isCreateOpen = useUiStore((s) => s.isCreateModalOpen);
  const openCreateModal = useUiStore((s) => s.openCreateModal);
  const closeCreateModal = useUiStore((s) => s.closeCreateModal);

  const handleCloseModal = () => {
    closeCreateModal();
  };

  return {
    isCreateOpen,
    openCreateModal,
    closeCreateModal: handleCloseModal,
  };
};
