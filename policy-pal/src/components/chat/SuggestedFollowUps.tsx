import { motion } from 'framer-motion';

interface SuggestedFollowUpsProps {
  suggestions: string[];
  onSelect: (suggestion: string) => void;
}

export function SuggestedFollowUps({ suggestions, onSelect }: SuggestedFollowUpsProps) {
  if (suggestions.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto"
    >
      <p className="text-xs text-muted-foreground mb-2">Suggested follow-ups:</p>
      <div className="flex flex-wrap gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {suggestions.map((suggestion, index) => (
          <motion.button
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => onSelect(suggestion)}
            className="px-3 py-1.5 text-sm bg-muted hover:bg-muted/80 text-foreground rounded-full border border-border/50 transition-colors whitespace-nowrap"
          >
            {suggestion}
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
