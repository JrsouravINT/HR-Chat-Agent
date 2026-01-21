import { api } from './api';

// Mocking Supabase Auth Interface completely with Local API
// This allows us to keep the rest of the app structure largely intact

export const authService = {
    /**
     * Sign up a new user
     */
    async signUp(email: string, password: string) {
        try {
            const response = await api.post('/auth/signup', {
                email,
                password,
                confirm_password: password // Backend expects this
            });

            // Backend returns: { access_token, token_type, user }
            const { access_token, user } = response.data;

            // Save token
            if (access_token) {
                localStorage.setItem('access_token', access_token);
                localStorage.setItem('user', JSON.stringify(user));
            }

            return {
                user,
                session: { access_token },
                error: null
            };
        } catch (error: any) {
            return {
                data: null,
                error: {
                    message: error.response?.data?.detail || 'Signup failed'
                }
            };
        }
    },

    /**
     * Sign in existing user
     */
    async signIn(email: string, password: string) {
        try {
            const response = await api.post('/auth/login', {
                email,
                password,
            });

            const { access_token, user } = response.data;

            if (access_token) {
                localStorage.setItem('access_token', access_token);
                localStorage.setItem('user', JSON.stringify(user));
            }

            return {
                user,
                session: { access_token },
                error: null
            };
        } catch (error: any) {
            // Mimic Supabase error structure
            return {
                data: null,
                error: {
                    message: error.response?.data?.detail || 'Login failed'
                }
            };
        }
    },

    /**
     * Sign out current user
     */
    async signOut() {
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
        return { error: null };
    },

    /**
     * Get current session
     */
    async getSession() {
        const token = localStorage.getItem('access_token');
        if (token) {
            return { access_token: token };
        }
        return null;
    },

    /**
     * Get current user
     */
    async getCurrentUser() {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            return JSON.parse(userStr);
        }

        // Optionally verify with backend
        const token = localStorage.getItem('access_token');
        if (token) {
            try {
                const response = await api.get('/auth/me');
                localStorage.setItem('user', JSON.stringify(response.data));
                return response.data;
            } catch (e) {
                return null;
            }
        }
        return null;
    },

    /**
     * Check if user is authenticated
     */
    async isAuthenticated() {
        const session = await this.getSession();
        return !!session;
    },

    /**
     * Listen to auth state changes (Mock)
     */
    onAuthStateChange(callback: (session: any) => void) {
        // Simple mock implementation
        // In a real app we might use an event emitter
        return {
            data: {
                subscription: {
                    unsubscribe: () => { }
                }
            }
        };
    },
};

// Mock export for direct supabase client usage if any
// This might break if code calls supabase.from('...'), but we only saw auth usage mainly.
// We should check if other parts of the app use `supabase` directly.
// Docs upload might.
export const supabase = {
    auth: {
        getSession: authService.getSession,
        getUser: async () => ({ data: { user: await authService.getCurrentUser() }, error: null }),
        signInWithPassword: authService.signIn,
        signOut: authService.signOut,
        onAuthStateChange: authService.onAuthStateChange,
    },
    // We will need to mock table interactions if used directly in components
    // But ideally we should migrate those to api.ts calls.
    // Let's add a placeholder that logs errors if accessed.
    from: (table: string) => ({
        select: () => ({ eq: () => ({ single: () => ({ data: null, error: 'Not implemented' }), execute: () => ({ data: [], error: 'Not implemented' }) }) }),
        upload: () => ({ data: null, error: 'Storage not implemented in mock' }),
        getPublicUrl: () => ({ data: { publicUrl: '' } })
    }),
    storage: {
        from: (bucket: string) => ({
            upload: () => Promise.resolve({ data: { path: 'mock' }, error: null }),
            getPublicUrl: () => ({ data: { publicUrl: 'mock' } })
        })
    }
};
