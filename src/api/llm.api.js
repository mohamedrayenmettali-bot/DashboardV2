import api from './axios';

export const llmApi = {
  chat: (messages, context = {}) =>
    api.post('/api/llm/chat', { messages, context }),
};
