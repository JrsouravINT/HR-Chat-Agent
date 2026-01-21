import { useRef, useEffect } from 'react';
import { ChatMessage } from './ChatMessage';
import { TypingIndicator } from './TypingIndicator';
import { useChatStore } from '@/store/chatStore';
import { useAuthStore } from '@/store/authStore';
import { motion } from 'framer-motion';
import { MessageSquare } from 'lucide-react';

export function ChatWindow() {
  const { messages, isLoading } = useChatStore();
  const { user } = useAuthStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isAdmin = user?.role === 'hr_admin' || user?.role === 'admin' || user?.role === 'hr';


  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md"
        >
          <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center">
            <MessageSquare className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-xl font-display font-semibold mb-2">
            How can I help you today?
          </h2>
          <p className="text-muted-foreground text-sm">
            Ask me anything about company policies, leave requests, benefits, payroll,
            or any other HR-related questions.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {[
              'How many leave days do I have?',
              'When is payday?',
              'Benefits overview',
            ].map((suggestion) => (
              <span
                key={suggestion}
                className="px-3 py-1.5 text-xs bg-muted text-muted-foreground rounded-full"
              >
                {suggestion}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 scrollbar-thin">
      {messages.map((message) => (
        <ChatMessage key={message.id} message={message} isAdmin={isAdmin} />
      ))}
      {isLoading && <TypingIndicator />}
      <div ref={messagesEndRef} />
    </div>
  );
}
