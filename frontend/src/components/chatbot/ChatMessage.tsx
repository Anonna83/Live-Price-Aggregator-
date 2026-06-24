// components/chatbot/ChatMessage.tsx
"use client";

interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
}

export default function ChatMessage({ role, content }: ChatMessageProps) {
  const isUser = role === 'user';

  return (
    <div className={`flex items-start gap-2 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div
        className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
          isUser ? 'bg-teal-900 text-white' : 'bg-slate-200 dark:bg-slate-700'
        }`}
      >
        {isUser ? '👤' : '🤖'}
      </div>
      <div
        className={`max-w-[80%] p-3 rounded-2xl text-sm ${
          isUser
            ? 'bg-teal-900 text-white rounded-tr-none'
            : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-tl-none'
        }`}
      >
        {content}
      </div>
    </div>
  );
}