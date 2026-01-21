import { SidebarLayout } from '@/layouts/SidebarLayout';
import { FloatingChat } from '@/components/FloatingChat';

export default function DashboardPage() {
    const handleSendMessage = (message: string) => {
        console.log('Message sent:', message);
        // Here you can integrate with your actual chat API
    };

    return (
        <SidebarLayout>
            <div className="h-full flex items-center justify-center bg-gray-50">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Welcome to HR Assistant
                    </h1>
                    <p className="text-gray-600 mb-6">
                        Click the chat button to get started
                    </p>
                    <div className="flex gap-4 justify-center flex-wrap max-w-2xl">
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex-1 min-w-[200px]">
                            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                <span className="text-2xl">📋</span>
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-1">Recent Policies</h3>
                            <p className="text-sm text-gray-600">View latest policy updates</p>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex-1 min-w-[200px]">
                            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                <span className="text-2xl">💬</span>
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-1">Ask HR</h3>
                            <p className="text-sm text-gray-600">Get instant answers</p>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 flex-1 min-w-[200px]">
                            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                <span className="text-2xl">❓</span>
                            </div>
                            <h3 className="font-semibold text-gray-900 mb-1">FAQ</h3>
                            <p className="text-sm text-gray-600">Browse common questions</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Floating Chat Widget */}
            <FloatingChat
                onSendMessage={handleSendMessage}
                suggestedQuestions={[
                    'Show my leave balance',
                    'Payroll rules',
                    'Leave policy',
                    'Working hours policy',
                ]}
            />
        </SidebarLayout>
    );
}
