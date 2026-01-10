import React from 'react';
import { useListIntegrationsQuery } from '../../../services/rtk/integrationApi';
import styles from './IntegrationSelector.module.scss';
import type { IntegrationSelectorProps, IntegrationKey } from '../types';

const IntegrationSelector: React.FC<IntegrationSelectorProps> = ({ selected, onChange, disabled }) => {
  const { data, isLoading, isError } = useListIntegrationsQuery();

  if (isLoading) return <div className={styles.loading} aria-live="polite" role="status">Завантаження інтеграцій…</div>;
  if (isError || !data) return <div role="alert" className={styles.error}>Не вдалося завантажити інтеграції.</div>;

  const toggle = (key: IntegrationKey) => {
    const isSelected = selected.includes(key);
    const next = isSelected ? selected.filter((k) => k !== key) : [...selected, key];
    onChange(next);
  };

  return (
    <div className={styles.container}>
      <fieldset aria-labelledby="integration-selector-label" disabled={disabled}>
        <legend id="integration-selector-label">Доступні інтеграції</legend>
        <ul>
          {data.items.map((item) => (
            <li key={item.key}>
              <label>
                <input
                  type="checkbox"
                  checked={selected.includes(item.key)}
                  onChange={() => toggle(item.key)}
                  aria-checked={selected.includes(item.key)}
                  disabled={disabled}
                />
                <div className={styles.integrationInfo}>
                  <div className={styles.integrationName}>{item.name}</div>
                  <div className={styles.integrationDescription}>{item.description}</div>
                  {item.requiresAuth && <div className={styles.authRequired}>Потребує аутентифікації</div>}
                </div>
              </label>
            </li>
          ))}
        </ul>
      </fieldset>
    </div>
  );
};

export default IntegrationSelector;
