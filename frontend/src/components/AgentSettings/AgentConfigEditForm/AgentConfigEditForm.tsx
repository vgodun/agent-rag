import React, { useMemo, useState } from 'react';
import { useUpdateAgentMutation } from '../../../services/rtk/agentApi';
import { IntegrationSelector } from '../IntegrationSelector';
import styles from './AgentConfigEditForm.module.scss';
import type { AgentConfig, AgentConfigEditFormProps, IntegrationKey } from '../types';
import type { Agent } from '../../../models/agent';

const AgentConfigEditForm: React.FC<AgentConfigEditFormProps> = ({ agent, onClose, onSaved }) => {
  const [updateAgent, { isLoading }] = useUpdateAgentMutation();

  const initialConfig = useMemo(() => {
    const config = agent.config as AgentConfig;
    return {
      command_prefix: config.command_prefix ?? '!',
      integrations_enabled: (config.integrations_enabled ?? ['rag']) as IntegrationKey[],
      rag_settings: config.rag_settings ?? { temperature: 0.7 },
      calendar_settings: config.calendar_settings ?? null,
      trello_settings: config.trello_settings ?? null,
    };
  }, [agent]);

  const [commandPrefix, setCommandPrefix] = useState<string>(initialConfig.command_prefix);
  const [integrations, setIntegrations] = useState<IntegrationKey[]>(initialConfig.integrations_enabled);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!commandPrefix || commandPrefix.trim().length < 1) {
      setError('Префікс команди не може бути порожнім');
      return;
    }
    if (!integrations.length || !integrations.includes('rag')) {
      setError('Потрібно увімкнути принаймні RAG інтеграцію');
      return;
    }

    const newConfig = {
      command_prefix: commandPrefix.trim(),
      integrations_enabled: integrations,
      rag_settings: initialConfig.rag_settings,
      calendar_settings: initialConfig.calendar_settings,
      trello_settings: initialConfig.trello_settings,
    };

    try {
      const result = await updateAgent({ id: agent.id, data: { config: newConfig } }).unwrap();
      onSaved?.(result as unknown as Agent);
      onClose?.();
    } catch (e) {
      const error = e as { message?: string };
      setError('Не вдалося зберегти зміни: ' + (error.message || 'невідома помилка'));
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.form} aria-labelledby="agent-config-edit-title" noValidate>
      <h4 id="agent-config-edit-title">Редагувати налаштування агента</h4>

      <div className={styles.section}>
        <div className={styles.fieldGroup}>
          <label htmlFor="command-prefix">Префікс команди</label>
          <input
            id="command-prefix"
            type="text"
            value={commandPrefix}
            onChange={(e) => setCommandPrefix(e.target.value)}
            aria-invalid={!!error && !commandPrefix}
            aria-describedby={error ? 'form-error' : undefined}
            placeholder="Напр.: ! або нарада"
            disabled={isLoading}
          />
        </div>
      </div>

      <div className={styles.section}>
        <IntegrationSelector selected={integrations} onChange={setIntegrations} disabled={isLoading} />
      </div>

      {error && (
        <div id="form-error" className={styles.errorMessage} role="alert">
          {error}
        </div>
      )}

      <div className={styles.actions}>
        <button type="submit" disabled={isLoading} className={styles.primaryBtn}>
          {isLoading ? (
            <>
              <span className={styles.loadingSpinner} />
              Збереження…
            </>
          ) : (
            '💾 Зберегти'
          )}
        </button>
        <button type="button" onClick={onClose} disabled={isLoading} className={styles.secondaryBtn}>
          Скасувати
        </button>
      </div>
    </form>
  );
};

export default AgentConfigEditForm;
