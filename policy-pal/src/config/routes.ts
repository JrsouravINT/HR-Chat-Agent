export const ROUTES = {
  HOME: '/',
  CHAT: '/chat',
  FAQ: '/faq',
  POLICIES: '/policies',
  POLICY_VIEWER: '/policies/:id',
  LOGIN: '/login',
  ADMIN: {
    ROOT: '/admin',
    ESCALATIONS: '/admin/escalations',
    FAQ: '/admin/faq',
    POLICIES: '/admin/policies',
    ANALYTICS: '/admin/analytics',
  },
} as const;

export const PUBLIC_ROUTES = [ROUTES.LOGIN];

export const ADMIN_ROUTES = [
  ROUTES.ADMIN.ROOT,
  ROUTES.ADMIN.ESCALATIONS,
  ROUTES.ADMIN.FAQ,
  ROUTES.ADMIN.POLICIES,
  ROUTES.ADMIN.ANALYTICS,
];
