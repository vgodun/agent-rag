import React from 'react';
import styles from './TypingIndicator.module.scss';
import type { TypingIndicatorProps } from '../types';

const TypingIndicator: React.FC<TypingIndicatorProps> = ({ isTyping = true }) => {
  if (!isTyping) return null;
  
  return (
    <div className={styles.container} aria-label="Agent is typing">
      <div className={styles.dots}>
        <div className={styles.dot} />
        <div className={styles.dot} />
        <div className={styles.dot} />
      </div>
      <div className={styles.text}>Агент друкує…</div>
    </div>
  );
};

export default TypingIndicator;
