import { useState, useCallback } from 'react';
import { llmApi } from '../api/llm.api';

export function useChat(initialContext = {}) {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState(null);

  const sendMessage = useCallback(
    async (content, retrying = false) => {
      if (!content.trim()) return;
      const userMsg = { role: 'user', content };
      setMessages((prev) => [...prev, userMsg]);
      setIsTyping(true);
      setError(null);
      try {
        const allMessages = [...messages, userMsg];
        const response = await llmApi.chat(allMessages, initialContext);
        const reply = response.data.reply || '';
        setMessages((prev) => [...prev, { role: 'assistant', content: reply }]);
      } catch (err) {
        setError('Failed to get a response. Please try again.');
        if (!retrying) {
          setMessages((prev) => prev.slice(0, -1));
        }
      } finally {
        setIsTyping(false);
      }
    },
    [messages, initialContext]
  );

  const retry = useCallback(() => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUser) {
      setMessages((prev) => prev.filter((m) => m !== lastUser));
      sendMessage(lastUser.content, true);
    }
  }, [messages, sendMessage]);

  const clearHistory = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  return { messages, isTyping, error, sendMessage, retry, clearHistory };
}
