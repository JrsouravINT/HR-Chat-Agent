import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/lib/supabase';

interface ProtectedRouteProps {
    children: React.ReactNode;
    requiredRole?: 'employee' | 'hr_admin';
}


export function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
    const { isAuthenticated, user } = useAuthStore();
    const location = useLocation();
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        const checkSession = async () => {
            try {
                const session = await authService.getSession();
                if (!session && isAuthenticated) {
                    // Session expired, logout
                    useAuthStore.getState().logout();
                }
            } catch (error) {
                console.error('Session check failed:', error);
            } finally {
                setChecking(false);
            }
        };

        checkSession();
    }, [isAuthenticated]);

    if (checking) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!isAuthenticated) {
        // Redirect to login with return URL
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    // Check role if required
    if (requiredRole && user?.role !== requiredRole) {
        // Not authorized for this role
        return <Navigate to="/chat" replace />;
    }


    return <>{children}</>;
}
