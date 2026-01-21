import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    Calendar,
    Wallet,
    FileText,
    MessageSquare,
    HelpCircle,
    User,
    LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/lib/supabase';
import { useNavigate } from 'react-router-dom';

interface SidebarLayoutProps {
    children: ReactNode;
}

const quickAccessItems = [
    { icon: Calendar, label: 'Attendance', path: '/attendance' },
    { icon: Wallet, label: 'Leave Balance', path: '/leave-balance' },
    { icon: FileText, label: 'Recent Policies', path: '/policies' },
    { icon: MessageSquare, label: 'Ask HR', path: '/chat' },
    { icon: HelpCircle, label: 'FAQ', path: '/faq' },
];

export function SidebarLayout({ children }: SidebarLayoutProps) {
    const { user, logout } = useAuthStore();
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await authService.signOut();
            logout();
            navigate('/login');
        } catch (error) {
            console.error('Logout failed:', error);
            logout();
            navigate('/login');
        }
    };

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
                {/* User Profile */}
                <div className="p-6 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-full bg-gray-900 text-white flex items-center justify-center font-semibold text-lg">
                            {user?.name?.charAt(0).toUpperCase() || 'U'}
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-semibold text-gray-900 truncate">
                                {user?.name || 'User'}
                            </p>
                            <p className="text-xs text-gray-500 truncate">
                                Last login: {new Date().toLocaleDateString()}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Quick Access */}
                <div className="flex-1 overflow-y-auto p-4">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                        Quick Access
                    </h3>
                    <nav className="space-y-1">
                        {quickAccessItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = location.pathname === item.path ||
                                (item.path === '/chat' && location.pathname === '/chat');

                            return (
                                <Link
                                    key={item.path}
                                    to={item.path}
                                    className={cn(
                                        'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
                                        isActive
                                            ? 'bg-gray-900 text-white shadow-sm'
                                            : 'text-gray-700 hover:bg-gray-100'
                                    )}
                                >
                                    <Icon className="w-4 h-4" />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                {/* Logout */}
                <div className="p-4 border-t border-gray-200">
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors w-full"
                    >
                        <LogOut className="w-4 h-4" />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto">
                {children}
            </main>
        </div>
    );
}
