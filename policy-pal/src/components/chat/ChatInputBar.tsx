import { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, X, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ChatInputBarProps {
  onSend: (message: string, file?: File) => void;
  isLoading?: boolean;
  isUploading?: boolean;
  placeholder?: string;
}

export function ChatInputBar({ onSend, isLoading, isUploading, placeholder = 'Ask a question about company policies...' }: ChatInputBarProps) {
  const [input, setInput] = useState('');
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [input]);

  const handleSubmit = () => {
    if ((input.trim() || attachedFile) && !isLoading) {
      onSend(input.trim(), attachedFile || undefined);
      setInput('');
      setAttachedFile(null);
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!validTypes.includes(file.type)) {
        alert('Please upload only PDF or DOCX files');
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('File size must be less than 10MB');
        return;
      }

      setAttachedFile(file);
    }
  };

  const removeFile = () => {
    setAttachedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="border-t border-border bg-card p-4">
      <div className="max-w-4xl mx-auto">
        {/* File attachment preview */}
        {attachedFile && (
          <div className="mb-2 p-3 bg-muted/50 rounded-lg flex items-center justify-between border border-border">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-primary" />
              <div>
                <p className="text-sm font-medium">{attachedFile.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(attachedFile.size / 1024).toFixed(1)} KB
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={removeFile}
              className="h-6 w-6"
              disabled={isLoading}
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        )}

        <div className="flex items-end gap-3 bg-muted rounded-2xl p-2">
          {/* File attachment button */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx"
              onChange={handleFileSelect}
              className="hidden"
              disabled={isLoading}
            />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              className="flex-shrink-0"
              aria-label="Attach file"
              title="Attach PDF or DOCX file"
            >
              <Paperclip className="w-4 h-4" />
            </Button>
          </div>

          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={attachedFile ? `Ask about ${attachedFile.name}...` : placeholder}
            disabled={isLoading}
            rows={1}
            className={cn(
              'flex-1 bg-transparent resize-none border-0 focus:ring-0 focus:outline-none',
              'text-xs leading-relaxed px-2 py-2 min-h-[40px] max-h-[150px]',
              'placeholder:text-muted-foreground'
            )}
          />
          <Button
            variant="chat"
            size="icon"
            onClick={handleSubmit}
            disabled={(!input.trim() && !attachedFile) || isLoading}
            className="flex-shrink-0"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground mt-2 text-center">
          {attachedFile
            ? 'File attached. Press Enter to upload and ask'
            : 'Press Enter to send, Shift+Enter for new line. Click 📎 to attach files'}
        </p>
      </div>
    </div>
  );
}
