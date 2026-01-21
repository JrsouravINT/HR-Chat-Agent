import { motion } from 'framer-motion';

export function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-3 max-w-4xl mr-auto"
    >
      <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-medium bg-accent text-accent-foreground">
        AI
      </div>

      <div className="bg-muted text-foreground rounded-2xl rounded-bl-md px-4 py-3">
        <div className="flex items-center gap-1.5">
          <div className="typing-dot" />
          <div className="typing-dot" />
          <div className="typing-dot" />
        </div>
      </div>
    </motion.div>
  );
}
