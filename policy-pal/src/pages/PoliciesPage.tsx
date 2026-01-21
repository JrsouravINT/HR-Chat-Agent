import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, FileText, Download, Eye, Calendar, HardDrive, Plus, X, Trash2 } from 'lucide-react';
import { MainLayout } from '@/layouts/MainLayout';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getDocuments, getDocumentContent, deleteDocument } from '@/services/api';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useAuthStore } from '@/store/authStore';
import { PolicyUpload } from '@/components/admin/PolicyUpload';
import { useToast } from '@/hooks/use-toast';


import { ScrollArea } from '@/components/ui/scroll-area';

export default function PoliciesPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const { user } = useAuthStore();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const isAdmin = user?.role === 'hr_admin' || user?.role === 'admin';


  const { data: documents = [], isLoading } = useQuery({
    queryKey: ['documents'],
    queryFn: getDocuments,
  });

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAdmin) return;

    if (window.confirm('Are you sure you want to delete this policy document? This action cannot be undone.')) {
      try {
        await deleteDocument(id);
        toast({
          title: 'Document deleted',
          description: 'The policy document has been successfully removed.',
        });
        queryClient.invalidateQueries({ queryKey: ['documents'] });
      } catch (error) {
        toast({
          title: 'Delete failed',
          description: 'There was an error deleting the document. Please try again.',
          variant: 'destructive',
        });
      }
    }
  };


  const { data: docContent, isLoading: isLoadingContent } = useQuery({
    queryKey: ['document-content', selectedDocId],
    queryFn: () => getDocumentContent(selectedDocId!),
    enabled: !!selectedDocId,
  });

  const filteredDocs = documents.filter(
    (doc) =>
      (doc.title?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
      (doc.description?.toLowerCase() || '').includes(searchQuery.toLowerCase())
  );


  const selectedDocument = documents.find((d) => d.id === selectedDocId);

  return (
    <MainLayout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex-1 container mx-auto px-4 py-8"
      >
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div className="text-left">
              <h1 className="text-3xl font-display font-bold mb-2">Policy Documents</h1>
              <p className="text-muted-foreground">
                Access and review official company policies and guidelines
              </p>
            </div>
            {isAdmin && (
              <Button onClick={() => setIsUploadOpen(true)} className="gap-2 shadow-glow">
                <Plus className="w-4 h-4" />
                Upload Policy
              </Button>
            )}
          </div>

          {/* Search */}
          <div className="relative mb-8 max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search documents..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 text-base rounded-xl border-primary/10 bg-background/50 backdrop-blur-sm"
            />
          </div>

          {/* Documents Grid */}
          {isLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-48 bg-muted rounded-xl animate-pulse" />
              ))}
            </div>
          ) : filteredDocs.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-12"
            >
              <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No documents found</h3>
              <p className="text-muted-foreground">
                Try adjusting your search terms
              </p>
            </motion.div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredDocs.map((doc, index) => (
                <motion.div
                  key={doc.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card variant="interactive" className="h-full flex flex-col group border-primary/5 hover:border-primary/20">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                          <FileText className="w-5 h-5 text-primary" />
                        </div>
                        <Badge variant="muted" className="capitalize">{doc.fileType}</Badge>
                      </div>
                      <CardTitle className="text-base mt-3 line-clamp-1">{doc.title}</CardTitle>
                      <CardDescription className="line-clamp-2 min-h-[40px]">
                        {doc.description || 'No description available'}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 flex flex-col justify-end">
                      <div className="flex items-center gap-4 text-[10px] text-muted-foreground mb-4 overflow-hidden">
                        <span className="flex items-center gap-1 whitespace-nowrap">
                          <Calendar className="w-3 h-3" />
                          {new Date(doc.updatedAt).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1 whitespace-nowrap">
                          <HardDrive className="w-3 h-3" />
                          {doc.size || 'N/A'}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 gap-1"
                          onClick={() => setSelectedDocId(doc.id)}
                        >
                          <Eye className="w-3 h-3" />
                          View
                        </Button>
                        {isAdmin && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-destructive hover:bg-destructive/10 gap-1 border-destructive/20 hover:border-destructive/50"
                            onClick={(e) => handleDelete(doc.id, e)}
                            title="Delete Policy"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        )}

                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>

      {/* Document Viewer Dialog */}
      <Dialog open={!!selectedDocId} onOpenChange={() => setSelectedDocId(null)}>
        <DialogContent className="max-w-4xl h-[90vh] flex flex-col p-0 overflow-hidden bg-background">
          <DialogHeader className="p-6 border-b shrink-0">
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-xl">{selectedDocument?.title}</DialogTitle>
                <DialogDescription>
                  Full extracted content for policy review
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <ScrollArea className="flex-1 p-6">
            {isLoadingContent ? (
              <div className="flex flex-col items-center justify-center h-full py-20 space-y-4">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full"
                />
                <p className="text-muted-foreground animate-pulse">Extracting content...</p>
              </div>
            ) : (
              <div className="prose prose-sm dark:prose-invert max-w-none">
                <div className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-foreground/90 bg-muted/30 p-6 rounded-xl border border-primary/5 shadow-inner">
                  {docContent || 'No content could be extracted from this document.'}
                </div>
              </div>
            )}
          </ScrollArea>

          <div className="p-4 border-t bg-muted/20 flex justify-end">
            <Button variant="outline" onClick={() => setSelectedDocId(null)}>
              Close Viewer
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Upload Dialog for Admins */}
      <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Upload New Policy</DialogTitle>
            <DialogDescription>
              Upload PDF, Word, PowerPoint, or Text files. They will be automatically processed for AI chat and document viewing.
            </DialogDescription>
          </DialogHeader>
          <PolicyUpload
            onSuccess={() => {
              queryClient.invalidateQueries({ queryKey: ['documents'] });
              setIsUploadOpen(false);
            }}
            onClose={() => setIsUploadOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}

