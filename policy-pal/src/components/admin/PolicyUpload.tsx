import { useState } from 'react';
import { Upload, X, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { uploadDocument } from '@/services/api';
import { useToast } from '@/hooks/use-toast';

interface PolicyUploadProps {
    onSuccess?: () => void;
    onClose?: () => void;
}

export function PolicyUpload({ onSuccess, onClose }: PolicyUploadProps) {
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);
    const { toast } = useToast();

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            const allowedExtensions = ['.pdf', '.docx', '.doc', '.pptx', '.ppt', '.txt'];
            const ext = selectedFile.name.substring(selectedFile.name.lastIndexOf('.')).toLowerCase();

            if (!allowedExtensions.includes(ext)) {
                toast({
                    title: "Invalid file type",
                    description: `Allowed formats: ${allowedExtensions.join(', ')}`,
                    variant: "destructive"
                });
                return;
            }
            setFile(selectedFile);
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setUploading(true);
        setProgress(20);

        try {
            await uploadDocument(file, { category: 'General' });
            setProgress(100);
            toast({
                title: "Upload successful",
                description: `${file.name} has been processed and indexed.`
            });
            if (onSuccess) onSuccess();
            if (onClose) onClose();
        } catch (error: any) {
            console.error("Upload failed", error);
            toast({
                title: "Upload failed",
                description: error.response?.data?.detail || "Something went wrong during upload.",
                variant: "destructive"
            });
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="space-y-4 py-4">
            {!file ? (
                <div
                    onClick={() => document.getElementById('file-upload')?.click()}
                    className="border-2 border-dashed border-muted-foreground/20 rounded-xl p-12 text-center cursor-pointer hover:border-primary/50 transition-colors bg-muted/30"
                >
                    <input
                        id="file-upload"
                        type="file"
                        className="hidden"
                        onChange={handleFileChange}
                        accept=".pdf,.docx,.doc,.pptx,.ppt,.txt"
                    />
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                        <Upload className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-semibold mb-1">Click to upload policy</h3>
                    <p className="text-sm text-muted-foreground">
                        PDF, DOCX, PPTX or TXT (Max 10MB)
                    </p>
                </div>
            ) : (
                <AnimatePresence>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-muted/50 rounded-xl p-4 border border-border"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                    <FileText className="w-5 h-5 text-primary" />
                                </div>
                                <div>
                                    <p className="font-medium text-sm truncate max-w-[200px]">{file.name}</p>
                                    <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                                </div>
                            </div>
                            {!uploading && (
                                <Button variant="ghost" size="icon" onClick={() => setFile(null)}>
                                    <X className="w-4 h-4" />
                                </Button>
                            )}
                        </div>

                        {uploading && (
                            <div className="space-y-2 mb-4">
                                <div className="flex justify-between text-xs">
                                    <span>Processing...</span>
                                    <span>{progress}%</span>
                                </div>
                                <Progress value={progress} className="h-1.5" />
                            </div>
                        )}

                        <div className="flex gap-2">
                            <Button
                                className="w-full gap-2"
                                disabled={uploading}
                                onClick={handleUpload}
                            >
                                {uploading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Uploading...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle2 className="w-4 h-4" />
                                        Confirm Upload
                                    </>
                                )}
                            </Button>
                        </div>
                    </motion.div>
                </AnimatePresence>
            )}
        </div>
    );
}
