import React, { useRef, useEffect, useState, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import rehypeHighlight from 'rehype-highlight';
import 'highlight.js/styles/github.css';
import 'katex/dist/katex.min.css';
import styles from './ChatHistory.module.scss';
import { TypingIndicator } from '../TypingIndicator';
import type { ChatHistoryProps } from '../types';

const ChatHistory: React.FC<ChatHistoryProps> = ({ 
  messages, 
  isTyping = false, 
  onLoadMore,
  hasMore = false,
  isLoadingMore = false 
}) => {
  const endRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [prevScrollHeight, setPrevScrollHeight] = useState(0);
  const copyTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  // Handle scroll for loading more messages
  const handleScroll = useCallback(() => {
    const container = containerRef.current;
    if (!container || !onLoadMore || !hasMore || isLoadingMore) return;

    // Check if scrolled to top
    if (container.scrollTop === 0) {
      setPrevScrollHeight(container.scrollHeight);
      onLoadMore();
    }
  }, [onLoadMore, hasMore, isLoadingMore]);

  // Restore scroll position after loading more messages
  useEffect(() => {
    const container = containerRef.current;
    if (container && prevScrollHeight > 0 && isLoadingMore === false) {
      const newScrollHeight = container.scrollHeight;
      container.scrollTop = newScrollHeight - prevScrollHeight;
      setPrevScrollHeight(0);
    }
  }, [messages.length, isLoadingMore, prevScrollHeight]);

  const handleCopyCode = async (code: string, id: string) => {
    try {
      // Clear existing timeout
      if (copyTimeoutRef.current) {
        clearTimeout(copyTimeoutRef.current);
      }
      
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      copyTimeoutRef.current = setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  if (messages.length === 0 && !isTyping) {
    return <div className={styles.empty}>Історія чату порожня. Почніть розмову!</div>;
  }

  return (
    <div 
      ref={containerRef}
      className={styles.container} 
      role="log" 
      aria-label="Історія чату"
      onScroll={handleScroll}
    >
      {isLoadingMore && (
        <div className={styles.loadingMore}>
          Завантаження...
        </div>
      )}
      {messages.map((msg) => (
        <div key={msg.id} className={`${styles.message} ${styles[msg.author]}`} role="article">
          <div className={styles.author}>{msg.author === 'user' ? 'Ви' : 'Агент'}</div>
          <div className={styles.text}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm, remarkMath]}
              rehypePlugins={[rehypeKatex, rehypeHighlight]}
              components={{
                code(props) {
                  const { className, children } = props;
                  const inline = !className?.toString().startsWith('language-');
                  const match = /language-(\w+)/.exec(className || '');
                  const language = match ? match[1] : '';
                  const codeString = String(children).replace(/\n$/, '');
                  const codeId = `code-${msg.id}-${language}`;
                  
                  return !inline && language ? (
                    <div className={styles.codeBlock}>
                      <div className={styles.codeHeader}>
                        <span className={styles.codeLang}>{language}</span>
                        <button
                          className={styles.copyButton}
                          onClick={() => handleCopyCode(codeString, codeId)}
                          aria-label="Копіювати код"
                        >
                          {copiedId === codeId ? (
                            <>
                              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M13.5 4.5L6 12L2.5 8.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                              </svg>
                              <span>Скопійовано!</span>
                            </>
                          ) : (
                            <>
                              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <rect x="5" y="5" width="9" height="9" rx="1" stroke="currentColor" strokeWidth="1.5"/>
                                <path d="M3 10V3C3 2.44772 3.44772 2 4 2H11" stroke="currentColor" strokeWidth="1.5"/>
                              </svg>
                              <span>Копіювати</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre>
                        <code className={className} {...props}>
                          {children}
                        </code>
                      </pre>
                    </div>
                  ) : (
                    <code className={className} {...props}>
                      {children}
                    </code>
                  );
                },
              }}
            >
              {msg.text}
            </ReactMarkdown>
          </div>
          <div className={styles.timestamp}>
            {new Date(msg.timestamp).toLocaleString('uk-UA', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })}
          </div>
        </div>
      ))}
      {isTyping && (
        <div className={`${styles.message} ${styles.assistant}`}>
          <div className={styles.author}>Агент</div>
          <TypingIndicator />
        </div>
      )}
      <div ref={endRef} />
    </div>
  );
};

export default ChatHistory;
