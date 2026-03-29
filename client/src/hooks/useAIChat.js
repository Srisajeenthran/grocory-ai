import { useState } from 'react';
import { sendChatMessage } from '../services/aiService';
import { useSelector } from 'react-redux';

export const useAIChat = () => {
  const [loading, setLoading] = useState(false);
  const { token } = useSelector(state => state.auth);

  const sendMessage = async (message, context = {}) => {
    setLoading(true);
    try {
      const data = await sendChatMessage(token, message, context);
      setLoading(false);
      return data.reply;
    } catch (error) {
      setLoading(false);
      console.error("AI Chat Error:", error);
      return "I'm having trouble connecting to the AI service. Please ensure the backend is running and configured.";
    }
  };

  return { sendMessage, loading };
};
