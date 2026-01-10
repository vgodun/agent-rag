import { useAgentDetailLogic } from '../../hooks/AgentDetail';
import type { AgentDetailProps, AgentConfig } from './types';
import styles from './AgentDetail.module.scss';
import { useUiStore } from '../../store/ui';
import {
  AgentConfigEditForm,
  SidePanel,
  ChatHistory,
  ChatInput,
} from '../AgentSettings';
import { useAgentChat } from '../../hooks/useAgentChat';

const AgentDetail = (props: AgentDetailProps) => {
  const hookData = useAgentDetailLogic();
  const isEditOpen = useUiStore((s) => s.isEditModalOpen);
  const openEdit = useUiStore((s) => s.openEditModal);
  const closeEdit = useUiStore((s) => s.closeEditModal);

  // Use props if provided, otherwise use hook data
  const agent = props.agent ?? hookData.agent;
  const isLoading = props.isLoading ?? hookData.isLoading;
  const error = props.error ?? hookData.error;
  const selectedAgentId = hookData.selectedAgentId;

  const { messages, isTyping, isLoadingHistory, sendMessage, loadMoreMessages, hasMore, isFetchingMore } = useAgentChat({
    agentId: agent?.id ?? '',
  });

  if (!selectedAgentId && !props.agent) {
    return <div className={styles.status} role="status">Оберіть агента зі списку.</div>;
  }

  if (isLoadingHistory) {
    return <div className={styles.status} role="status">Завантаження історії чату...</div>;
  }

  if (isLoading) {
    return <div className={styles.status} role="status" aria-live="polite">Завантаження даних агента…</div>;
  }

  if (error) {
    return <div className={styles.status} role="alert">Сталася помилка при завантаженні агента.</div>;
  }

  if (!agent) {
    return <div>Дані агента недоступні.</div>;
  }

  const config = agent.config as Partial<AgentConfig>;

  return (
    <>
      <section className={styles.mainContainer}>
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <h3 id="agent-detail-heading">{agent.name}</h3>
            <div className={styles.agentMeta}>
              <span className={styles.badge}>{config.command_prefix || '?'}</span>
              <span className={styles.badgeSecondary}>{config.integrations_enabled?.join(', ') || 'No integrations'}</span>
            </div>
          </div>
          <div className={styles.headerActions}>
            {props.onDelete && (
              <button 
                onClick={() => props.onDelete?.(agent.id)} 
                className={styles.headerBtnDanger}
                aria-label="Видалити агента"
                title="Видалити"
              >
                🗑️
              </button>
            )}
            <button
              onClick={() => (props.onEdit ? props.onEdit(agent) : openEdit())}
              className={styles.settingsBtn}
              aria-label="Налаштування агента"
              title="Налаштування"
            >
              ⚙️
            </button>
          </div>
        </div>

        <div className={styles.chatWrapper}>
          <ChatHistory 
            messages={messages} 
            isTyping={isTyping}
            onLoadMore={loadMoreMessages}
            hasMore={hasMore}
            isLoadingMore={isFetchingMore}
          />
          <ChatInput onSend={sendMessage} disabled={isTyping} agentId={agent?.id} />
        </div>
      </section>

      <SidePanel isOpen={isEditOpen} onClose={closeEdit} title="Редагувати налаштування">
        <AgentConfigEditForm agent={agent} onClose={closeEdit} />
      </SidePanel>
    </>
  );
};

export default AgentDetail;
