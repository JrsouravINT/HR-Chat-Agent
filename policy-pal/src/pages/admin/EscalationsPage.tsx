import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Search,
  Filter,
  MessageCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  Send,
} from 'lucide-react';
import { MainLayout } from '@/layouts/MainLayout';
import { useAuthStore } from '@/store/authStore';
import { Input } from '@/components/ui/input';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getEscalations, respondEscalation } from '@/services/api';
import { useToast } from '@/hooks/use-toast';
import type { Escalation } from '@/types';

const statusConfig = {
  pending: { label: 'Pending', variant: 'warning' as const, icon: Clock },
  'in-progress': { label: 'In Progress', variant: 'default' as const, icon: AlertCircle },
  resolved: { label: 'Resolved', variant: 'success' as const, icon: CheckCircle2 },
};

const priorityConfig = {
  low: { label: 'Low', variant: 'muted' as const },
  medium: { label: 'Medium', variant: 'warning' as const },
  high: { label: 'High', variant: 'destructive' as const },
};

export default function EscalationsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEscalation, setSelectedEscalation] = useState<Escalation | null>(null);
  const [response, setResponse] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: escalations = [], isLoading } = useQuery({
    queryKey: ['escalations'],
    queryFn: getEscalations,
  });

  const respondMutation = useMutation({
    mutationFn: ({ id, reply }: { id: string; reply: string }) =>
      respondEscalation(id, reply),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['escalations'] });
      toast({
        title: 'Response sent',
        description: 'The employee has been notified.',
      });
      setSelectedEscalation(null);
      setResponse('');
    },
  });

  const { user } = useAuthStore();
  const isAdmin = user?.role === 'hr_admin' || user?.role === 'admin';

  const filteredEscalations = escalations.filter(
    (e) =>
      (e.question?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (e.employeeName?.toLowerCase() || '').includes(searchQuery.toLowerCase())
  );


  const pendingCount = escalations.filter((e) => e.status === 'pending').length;

  return (
    <MainLayout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex-1 container mx-auto px-4 py-8"
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-display font-bold">Escalations</h1>
              <p className="text-muted-foreground">
                Review and respond to employee questions
              </p>
            </div>
            {pendingCount > 0 && (
              <Badge variant="warning" className="text-sm py-1 px-3">
                {pendingCount} pending
              </Badge>
            )}
          </div>

          {/* Search */}
          <div className="relative mb-6 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search escalations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12"
            />
          </div>

          {/* Escalations List */}
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-32 bg-muted rounded-xl animate-pulse" />
              ))}
            </div>
          ) : filteredEscalations.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-12"
            >
              <MessageCircle className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No escalations</h3>
              <p className="text-muted-foreground">
                All caught up! No pending escalations to review.
              </p>
            </motion.div>
          ) : (
            <div className="space-y-4">
              {filteredEscalations.map((escalation, index) => {
                const status = statusConfig[escalation.status];
                const priority = priorityConfig[escalation.priority];
                const StatusIcon = status.icon;

                return (
                  <motion.div
                    key={escalation.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card
                      variant="interactive"
                      className="cursor-pointer"
                      onClick={() => setSelectedEscalation(escalation)}
                    >
                      <CardHeader className="pb-2">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <CardTitle className="text-base line-clamp-2">
                              {escalation.question}
                            </CardTitle>
                            <CardDescription className="mt-1">
                              From: {escalation.employeeName} ({escalation.employeeEmail})
                            </CardDescription>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={priority.variant}>{priority.label}</Badge>
                            <Badge variant={status.variant} className="gap-1">
                              <StatusIcon className="w-3 h-3" />
                              {status.label}
                            </Badge>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <span>
                            Received: {new Date(escalation.createdAt).toLocaleString()}
                          </span>
                          {escalation.status === 'resolved' && escalation.respondedAt && (
                            <span>
                              Resolved: {new Date(escalation.respondedAt).toLocaleString()}
                            </span>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>

      {/* Response Dialog */}
      <Dialog
        open={!!selectedEscalation}
        onOpenChange={() => setSelectedEscalation(null)}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Respond to Escalation</DialogTitle>
            <DialogDescription>
              From: {selectedEscalation?.employeeName} (
              {selectedEscalation?.employeeEmail})
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <p className="font-medium mb-1">Question:</p>
              <p className="text-muted-foreground">{selectedEscalation?.question}</p>
            </div>

            {selectedEscalation?.status === 'resolved' ? (
              <div className="p-4 bg-success/10 border border-success/20 rounded-lg">
                <p className="font-medium mb-1 text-success">Response:</p>
                <p className="text-muted-foreground">{selectedEscalation?.response}</p>
                <p className="text-xs text-muted-foreground mt-2">
                  Responded by {selectedEscalation?.respondedBy} on{' '}
                  {selectedEscalation?.respondedAt &&
                    new Date(selectedEscalation.respondedAt).toLocaleString()}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <label className="text-sm font-medium">Your Response</label>
                <Textarea
                  value={response}
                  onChange={(e) => setResponse(e.target.value)}
                  placeholder="Type your response to the employee..."
                  rows={4}
                />
              </div>
            )}
          </div>

          {selectedEscalation?.status !== 'resolved' && (
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setSelectedEscalation(null)}
              >
                Cancel
              </Button>
              <Button
                onClick={() =>
                  selectedEscalation &&
                  respondMutation.mutate({
                    id: selectedEscalation.id,
                    reply: response,
                  })
                }
                disabled={!response.trim() || respondMutation.isPending || !isAdmin}
                className="gap-2"
              >
                <Send className="w-4 h-4" />
                {isAdmin ? 'Send Response' : 'Admin Only Access'}
              </Button>

            </DialogFooter>
          )}
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}
