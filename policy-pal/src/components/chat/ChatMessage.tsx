import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, FileText } from 'lucide-react';
import { useState } from 'react';
import type { ChatMessage as ChatMessageType } from '@/types';

interface ChatMessageProps {
  message: ChatMessageType;
  isAdmin?: boolean;
}

export function ChatMessage({ message, isAdmin = false }: ChatMessageProps) {
  const [showSources, setShowSources] = useState(false);
  const isUser = message.role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      className={cn(
        'flex gap-3 max-w-4xl',
        isUser ? 'ml-auto flex-row-reverse' : 'mr-auto'
      )}
    >
      <div
        className={cn(
          'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-medium',
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-accent text-accent-foreground'
        )}
      >
        {isUser ? 'You' : 'AI'}
      </div>

      <div className={cn('flex flex-col gap-2', isUser ? 'items-end' : 'items-start')}>
        <div
          className={cn(
            'max-w-xl px-4 py-3 rounded-2xl',
            isUser
              ? 'bg-primary text-primary-foreground rounded-br-md'
              : 'bg-muted text-foreground rounded-bl-md'
          )}
        >
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
        </div>

        {!isUser && message.confidence !== undefined && isAdmin && (
          <Badge variant="confidence" confidence={message.confidence}>
            Confidence: {Math.round(message.confidence * 100)}%
          </Badge>
        )}

        {!isUser && message.sources && message.sources.length > 0 && (
          <div className="w-full max-w-xl">
            <button
              onClick={() => setShowSources(!showSources)}
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
            >
              <FileText className="w-3 h-3" />
              <span>{message.sources.length} source(s)</span>
              <ChevronDown
                className={cn(
                  'w-3 h-3 transition-transform',
                  showSources && 'rotate-180'
                )}
              />
            </button>

            {showSources && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-2 space-y-2"
              >
                {message.sources.map((source) => (
                  <div
                    key={source.id}
                    className="p-2 bg-muted/50 rounded-lg border border-border/50"
                  >
                    <p className="text-xs font-medium">{source.title}</p>
                    <p className="text-xs text-muted-foreground">{source.excerpt}</p>
                    {source.pageNumber && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Page {source.pageNumber}
                      </p>
                    )}
                  </div>
                ))}
              </motion.div>
            )}
          </div>
        )}

        <span className="text-xs text-muted-foreground">
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>
    </motion.div>
  );
}
