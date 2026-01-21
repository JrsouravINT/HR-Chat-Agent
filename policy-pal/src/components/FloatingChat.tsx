import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, Mic, X, Minimize2, Maximize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface FloatingChatProps {
    onSendMessage?: (message: string) => void;
    suggestedQuestions?: string[];
}

export function FloatingChat({ onSendMessage, suggestedQuestions = [] }: FloatingChatProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [message, setMessage] = useState('');
    const [messages, setMessages] = useState<Array<{ text: string; isUser: boolean }>>([
        {
            text: "Hello! I'm your HR Policy Assistant.\nHow can I help you today?",
            isUser: false,
        },
    ]);

    const defaultSuggestions = [
        'Show my leave balance',
        'Payroll rules',
        'Leave policy',
        'Working hours policy',
    ];

    const suggestions = suggestedQuestions.length > 0 ? suggestedQuestions : defaultSuggestions;

    const handleSend = () => {
        if (!message.trim()) return;

        // Add user message
        setMessages((prev) => [...prev, { text: message, isUser: true }]);

        // Call parent handler
        if (onSendMessage) {
            onSendMessage(message);
        }

        setMessage('');
    };

    const handleSuggestionClick = (suggestion: string) => {
        setMessage(suggestion);
        handleSend();
    };

    return (
        <>
            {/* Floating Button */}
            <AnimatePresence>
                {!isOpen && (
                    <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        className="fixed bottom-6 right-6 z-50"
                    >
                        <Button
                            onClick={() => setIsOpen(true)}
                            size="lg"
                            className="h-14 w-14 rounded-full bg-blue-500 hover:bg-blue-600 shadow-lg hover:shadow-xl transition-all"
                        >
                            <MessageSquare className="w-6 h-6" />
                        </Button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 100, scale: 0.8 }}
                        animate={{
                            opacity: 1,
                            y: 0,
                            scale: 1,
                            height: isMinimized ? 'auto' : '600px'
                        }}
                        exit={{ opacity: 0, y: 100, scale: 0.8 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className={cn(
                            'fixed bottom-6 right-6 z-50 bg-white rounded-lg shadow-2xl flex flex-col',
                            isMinimized ? 'w-80' : 'w-96'
                        )}
                    >
                        {/* Header */}
                        <div className="bg-blue-500 text-white px-4 py-3 rounded-t-lg flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <MessageSquare className="w-5 h-5" />
                                <div>
                                    <h3 className="font-semibold">HR Assistant</h3>
                                    <p className="text-xs text-blue-100">Ask me anything</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-white hover:bg-blue-600"
                                    onClick={() => setIsMinimized(!isMinimized)}
                                >
                                    {isMinimized ? (
                                        <Maximize2 className="w-4 h-4" />
                                    ) : (
                                        <Minimize2 className="w-4 h-4" />
                                    )}
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-white hover:bg-blue-600"
                                    onClick={() => setIsOpen(false)}
                                >
                                    <X className="w-4 h-4" />
                                </Button>
                            </div>
                        </div>

                        {/* Chat Body */}
                        {!isMinimized && (
                            <>
                                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                                    {messages.map((msg, index) => (
                                        <div
                                            key={index}
                                            className={cn(
                                                'flex',
                                                msg.isUser ? 'justify-end' : 'justify-start'
                                            )}
                                        >
                                            <div
                                                className={cn(
                                                    'max-w-[80%] px-4 py-2 rounded-lg whitespace-pre-line',
                                                    msg.isUser
                                                        ? 'bg-blue-500 text-white rounded-br-none'
                                                        : 'bg-white text-gray-800 border border-gray-200 rounded-bl-none'
                                                )}
                                            >
                                                <p className="text-sm">{msg.text}</p>
                                                <span className="text-xs opacity-70 mt-1 block">
                                                    {new Date().toLocaleTimeString('en-US', {
                                                        hour: 'numeric',
                                                        minute: '2-digit',
                                                    })}
                                                </span>
                                            </div>
                                        </div>
                                    ))}

                                    {/* Suggested Questions */}
                                    {messages.length === 1 && (
                                        <div className="space-y-2">
                                            <p className="text-xs text-gray-500 font-medium">
                                                Suggested questions:
                                            </p>
                                            <div className="flex flex-wrap gap-2">
                                                {suggestions.map((suggestion, index) => (
                                                    <button
                                                        key={index}
                                                        onClick={() => handleSuggestionClick(suggestion)}
                                                        className="px-3 py-1.5 text-xs bg-white border border-gray-300 rounded-full hover:bg-gray-50 hover:border-blue-400 transition-colors"
                                                    >
                                                        {suggestion}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Footer */}
                                <div className="p-4 border-t border-gray-200 bg-white rounded-b-lg">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Input
                                            placeholder="Type your question..."
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                            className="flex-1 text-sm"
                                        />
                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            className="h-9 w-9"
                                        >
                                            <Mic className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            size="icon"
                                            onClick={handleSend}
                                            className="h-9 w-9 bg-blue-500 hover:bg-blue-600"
                                        >
                                            <Send className="w-4 h-4" />
                                        </Button>
                                    </div>
                                    <button className="text-xs text-blue-500 hover:underline">
                                        Escalate to HR
                                    </button>
                                </div>
                            </>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
