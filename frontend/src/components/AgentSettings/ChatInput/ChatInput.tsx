import React, { useState, useEffect } from 'react';
import styles from './ChatInput.module.scss';
import type { ChatInputProps } from '../types';

const ChatInput: React.FC<ChatInputProps> = ({ onSend, disabled = false, agentId = '' }) => {
  const [input, setInput] = useState('');

  // Load draft from localStorage when agentId changes
  useEffect(() => {
    if (agentId) {
      const savedDraft = localStorage.getItem(`chat-draft-${agentId}`);
      if (savedDraft) {
        setInput(savedDraft);
      } else {
        setInput('');
      }
    }
  }, [agentId]);

  // Save draft to localStorage when input changes
  useEffect(() => {
    if (agentId) {
      if (input.trim()) {
        localStorage.setItem(`chat-draft-${agentId}`, input);
      } else {
        localStorage.removeItem(`chat-draft-${agentId}`);
      }
    }
  }, [input, agentId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onSend(input.trim());
      setInput('');
      // Clear draft after sending
      if (agentId) {
        localStorage.removeItem(`chat-draft-${agentId}`);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (input.trim() && !disabled) {
        onSend(input.trim());
        setInput('');
        // Clear draft after sending
        if (agentId) {
          localStorage.removeItem(`chat-draft-${agentId}`);
        }
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.container}>
      <textarea
        className={styles.input}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Запишіть повідомлення…"
        disabled={disabled}
        rows={2}
        aria-label="Введіть повідомлення для агента"
      />
      <button type="submit" className={styles.button} disabled={disabled || !input.trim()} aria-label="Надіслати повідомлення">
        📤
      </button>
    </form>
  );
};

export default ChatInput;
