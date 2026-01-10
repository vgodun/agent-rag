import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useCreateAgentMutation } from '../../services/rtk/agentApi';
import { useUiStore } from '../../store/ui';
import { Input, Textarea, Select, Button } from '../ui';
import type { AgentFormData } from './types';
import { agentFormSchema } from './schema';
import { useAgentFormSubmit } from '../../hooks/AgentCreateForm';
import styles from './AgentCreateForm.module.scss';

const AgentCreateForm = () => {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<AgentFormData>({
    resolver: yupResolver(agentFormSchema),
    defaultValues: {
      name: '',
      type: 'custom',
      configText: JSON.stringify({
        command_prefix: '!',
        integrations_enabled: ['rag'],
        rag_settings: { temperature: 0.7 },
      }, null, 2),
    },
  });

  const [, { error: apiError }] = useCreateAgentMutation();
  const { onSubmit } = useAgentFormSubmit();
  const closeCreateModal = useUiStore((s) => s.closeCreateModal);

  return (
    <form onSubmit={handleSubmit(onSubmit)} aria-label="Create agent form" className={styles.form}>
      <Input
        id="agent-name"
        label="Імʼя"
        type="text"
        required
        error={errors.name?.message}
        {...register('name')}
      />

      <Select
        id="agent-type"
        label="Тип"
        required
        error={errors.type?.message}
        options={[
          { value: 'custom', label: 'Custom' },
          { value: 'template', label: 'Template' },
        ]}
        {...register('type')}
      />

      <Textarea
        id="agent-config"
        label="Конфігурація (JSON)"
        required
        error={errors.configText?.message}
        helperText="Введіть валідний JSON"
        rows={6}
        {...register('configText')}
      />

      {apiError && (
        <div className={styles.apiError} role="alert">
          Помилка створення агента
        </div>
      )}

      <div className={styles.actions}>
        <Button type="button" variant="secondary" onClick={closeCreateModal}>
          Скасувати
        </Button>
        <Button type="submit" variant="primary" isLoading={isSubmitting}>
          Створити
        </Button>
      </div>
    </form>
  );
};

export default AgentCreateForm;
