// components/chatbot/ChatWidget.tsx
"use client";

import { useState } from "react";
import ChatWindow from "@/components/chatbot/ChatWindow";
import ChatButton from "@/components/chatbot/ChatButton";

interface ChatWidgetProps {
  productSlug?: string;
}

export default function ChatWidget({ productSlug }: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <ChatButton isOpen={isOpen} onClick={() => setIsOpen(!isOpen)} />
      {isOpen && (
        <ChatWindow
          productSlug={productSlug}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}