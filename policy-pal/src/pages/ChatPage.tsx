import { useState } from 'react';
import { motion } from 'framer-motion';
import { MainLayout } from '@/layouts/MainLayout';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { ChatInputBar } from '@/components/chat/ChatInputBar';
import { SuggestedFollowUps } from '@/components/chat/SuggestedFollowUps';
import { EscalationBanner } from '@/components/chat/EscalationBanner';
import { useChatStore } from '@/store/chatStore';
import { sendQuestion } from '@/services/api';
import { useToast } from '@/hooks/use-toast';
import type { ChatMessage } from '@/types';

export default function ChatPage() {
  const { messages, addMessage, setLoading, isLoading } = useChatStore();
  const [suggestedFollowUps, setSuggestedFollowUps] = useState<string[]>([]);
  const [showEscalation, setShowEscalation] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const { toast } = useToast();

  const handleSend = async (question: string, file?: File) => {
    // If there's a file, we need to upload it first
    if (file) {
      const userMessage: ChatMessage = {
        id: Date.now().toString(),
        role: 'user',
        content: `[Uploading ${file.name}...] ${question || 'Analyzing document...'}`,
        timestamp: new Date().toISOString(),
      };
      addMessage(userMessage);
      setLoading(true);
      setIsUploading(true); // Set uploading state

      try {
        // Upload the document first
        const { uploadDocument } = await import('@/services/api');
        await uploadDocument(file, {
          title: file.name,
          description: `Uploaded for query: ${question}`,
          category: 'General',
        });

        // Show success message
        const uploadSuccessMessage: ChatMessage = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `✅ Successfully uploaded and processed "${file.name}". The document has been indexed and is now searchable. ${question ? 'Analyzing your question...' : 'You can now ask questions about it!'}`,
          timestamp: new Date().toISOString(),
        };
        addMessage(uploadSuccessMessage);

        setIsUploading(false); // Upload complete

        // If there's a question, proceed to ask it
        if (question) {
          const response = await sendQuestion(question);
          addMessage(response.message);
          setSuggestedFollowUps(response.suggestedFollowUps);

          if (response.message.confidence && response.message.confidence < 0.7) {
            setShowEscalation(true);
          }
        }
      } catch (error) {
        setIsUploading(false); // Reset on error
        toast({
          title: 'Upload Failed',
          description: error instanceof Error ? error.message : 'Failed to upload document. Please try again.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
      return;
    }

    // Regular question without file
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: question,
      timestamp: new Date().toISOString(),
    };
    addMessage(userMessage);
    setLoading(true);
    setSuggestedFollowUps([]);
    setShowEscalation(false);

    try {
      const response = await sendQuestion(question);
      addMessage(response.message);
      setSuggestedFollowUps(response.suggestedFollowUps);

      // Show escalation banner if confidence is low
      if (response.message.confidence && response.message.confidence < 0.7) {
        setShowEscalation(true);
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to get a response. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEscalate = () => {
    toast({
      title: 'Escalated to HR',
      description: 'Your question has been sent to an HR representative. They will respond shortly.',
    });
    setShowEscalation(false);
  };

  return (
    <MainLayout>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex-1 flex flex-col"
      >
        <ChatWindow />

        <div className="p-4 space-y-4 bg-gradient-to-t from-background via-background to-transparent">
          {showEscalation && <EscalationBanner onEscalate={handleEscalate} />}

          {suggestedFollowUps.length > 0 && !isLoading && (
            <SuggestedFollowUps
              suggestions={suggestedFollowUps}
              onSelect={handleSend}
            />
          )}
        </div>

        <ChatInputBar onSend={handleSend} isLoading={isLoading} isUploading={isUploading} />
      </motion.div>
    </MainLayout>
  );
}

