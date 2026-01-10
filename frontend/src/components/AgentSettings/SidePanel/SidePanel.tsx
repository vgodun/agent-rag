import React from 'react';
import styles from './SidePanel.module.scss';
import type { SidePanelProps } from '../types';

const SidePanel: React.FC<SidePanelProps> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <>
      <div className={styles.overlay} onClick={onClose} role="presentation" />
      <aside className={styles.drawer} role="dialog" aria-labelledby="side-panel-title">
        <div className={styles.header}>
          <h3 id="side-panel-title" className={styles.title}>
            {title}
          </h3>
          <button
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Закрити панель"
            type="button"
          >
            ✕
          </button>
        </div>
        <div className={styles.content}>{children}</div>
      </aside>
    </>
  );
};

export default SidePanel;
