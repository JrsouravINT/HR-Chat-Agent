import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/lib/supabase';
import { useToast } from '@/hooks/use-toast';

export function LogoutButton() {
    const navigate = useNavigate();
    const { logout } = useAuthStore();
    const { toast } = useToast();

    const handleLogout = async () => {
        try {
            await authService.signOut();
            logout();

            toast({
                title: 'Logged out',
                description: 'You have been successfully logged out.',
            });

            navigate('/login', { replace: true });
        } catch (error) {
            console.error('Logout failed:', error);
            // Force logout even if API call fails
            logout();
            navigate('/login', { replace: true });
        }
    };

    return (
        <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="gap-2"
        >
            <LogOut className="w-4 h-4" />
            Logout
        </Button>
    );
}
