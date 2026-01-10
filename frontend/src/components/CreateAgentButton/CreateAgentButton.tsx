import { useCreateAgentButtonLogic } from '../../hooks';
import { AgentCreateForm } from '../AgentCreateForm';
import { Button } from '../ui';
import styles from './CreateAgentButton.module.scss';

const CreateAgentButton = () => {
  const { isCreateOpen, openCreateModal, closeCreateModal } = useCreateAgentButtonLogic();
  
  return (
    <div className={styles.wrapper}>
      <Button
        onClick={openCreateModal}
        aria-expanded={isCreateOpen}
        aria-controls="create-agent-modal"
      >
        Створити агента
      </Button>
      {isCreateOpen && (
        <>
          <div className={styles.overlay} onClick={closeCreateModal} />
          <div id="create-agent-modal" role="dialog" aria-labelledby="create-agent-heading" className={styles.modal}>
            <h3 id="create-agent-heading">Новий агент</h3>
            <AgentCreateForm />
          </div>
        </>
      )}
    </div>
  );
};

export default CreateAgentButton;
