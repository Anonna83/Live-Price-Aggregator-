// hooks/useChat.ts
import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export function useChat(productSlug?: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>("");

  // Generate or retrieve session ID
  useEffect(() => {
    const stored = localStorage.getItem("chat_session_id");
    if (stored) {
      setSessionId(stored);
    } else {
      const newId = crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36);
      localStorage.setItem("chat_session_id", newId);
      setSessionId(newId);
    }
  }, []);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!content.trim() || loading) return;

      const userMessage: Message = { role: 'user', content: content.trim() };
      setMessages((prev) => [...prev, userMessage]);
      setLoading(true);

      try {
        const response = await api.sendChatMessage({
          message: content.trim(),
          session_id: sessionId,
          product_slug: productSlug,
          history: messages, // optional, but can help with context
        });

        // Update session ID if changed
        if (response.session_id && response.session_id !== sessionId) {
          setSessionId(response.session_id);
          localStorage.setItem("chat_session_id", response.session_id);
        }

        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: response.reply || "I didn't quite get that. Could you rephrase?" },
        ]);
      } catch (error) {
        console.error('Chat error:', error);
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: "Sorry, I'm having trouble responding right now. Please try again later." },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [sessionId, productSlug, messages, loading]
  );

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return {
    messages,
    loading,
    sendMessage,
    clearMessages,
    sessionId,
  };
}