import { motion } from 'framer-motion';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EscalationBannerProps {
  onEscalate: () => void;
}

export function EscalationBanner({ onEscalate }: EscalationBannerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto"
    >
      <div className="flex items-center gap-3 p-4 bg-warning/10 border border-warning/30 rounded-xl">
        <div className="p-2 bg-warning/20 rounded-lg">
          <AlertTriangle className="w-5 h-5 text-warning" />
        </div>
        <div className="flex-1">
          <p className="text-sm font-medium">This question may require human assistance</p>
          <p className="text-xs text-muted-foreground">
            Would you like to escalate this to an HR representative?
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onEscalate}
          className="gap-1"
        >
          Escalate to HR
          <ArrowRight className="w-3 h-3" />
        </Button>
      </div>
    </motion.div>
  );
}
