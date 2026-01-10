import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { useSendMessageMutation, useGetMessagesQuery } from '../services/rtk/chatApi';
import type { ChatMessage } from '../components/AgentSettings';

interface UseChatProps {
  agentId: string;
}

export const useAgentChat = ({ agentId }: UseChatProps) => {
  const [offset, setOffset] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [sendMessage] = useSendMessageMutation();
  
  // Use ref to track current agentId for comparison
  const currentAgentIdRef = useRef(agentId);

  useEffect(() => {
    currentAgentIdRef.current = agentId;
  }, [agentId]);

  // Reset offset and typing when agentId changes
  useEffect(() => {
    setOffset(0);
    setIsTyping(false);
  }, [agentId]);

  const { data: historyData, isLoading: isLoadingHistory, isFetching } = useGetMessagesQuery(
    { agentId, limit: 50, offset },
    { skip: !agentId } // Don't fetch if agentId is empty
  );

  // Compute messages and hasMore from historyData
  const messages = useMemo<ChatMessage[]>(() => {
    if (!historyData?.messages) return [];
    return historyData.messages.map((msg) => ({
      id: msg.id,
      author: msg.author,
      text: msg.text,
      timestamp: msg.timestamp,
    }));
  }, [historyData]);

  const hasMore = useMemo(() => {
    if (!historyData) return true;
    return historyData.messages.length === 50 && historyData.messages.length < historyData.total;
  }, [historyData]);

  const loadMoreMessages = useCallback(() => {
    if (hasMore && !isFetching) {
      setOffset((prev) => prev + 50);
    }
  }, [hasMore, isFetching]);

  const handleSendMessage = useCallback(
    async (text: string) => {
      // Capture the agentId at the moment of sending
      const requestAgentId = currentAgentIdRef.current;
      
      setIsTyping(true);

      try {
        // Call real backend API
        await sendMessage({ agentId: requestAgentId, message: text }).unwrap();

        // Only update typing indicator if we're still on the same agent
        if (requestAgentId === currentAgentIdRef.current) {
          setIsTyping(false);
          // Messages will be automatically updated via RTK Query cache invalidation
        }
      } catch (error) {
        console.error('Failed to send message:', error);
        // Only show error if still on same agent
        if (requestAgentId === currentAgentIdRef.current) {
          setIsTyping(false);
        }
      }
    },
    [sendMessage]
  );

  return {
    messages,
    isTyping,
    isLoadingHistory,
    isFetchingMore: isFetching && offset > 0,
    hasMore,
    sendMessage: handleSendMessage,
    loadMoreMessages,
  };
};
