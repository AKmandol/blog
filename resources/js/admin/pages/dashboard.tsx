import { Head, router, usePage } from '@inertiajs/react';
import { useRef, useState } from 'react';
import {
    AdminAuditLogs,
    LoginRecords,
} from '@/admin/components/logs/activity-logs';
import type { AdminActivity } from '@/admin/components/logs/activity-logs';
import AdminAccessPanel from '@/admin/components/access/admin-access-panel';
import type {
    AdminAccessProps,
    AdminAccessView,
} from '@/admin/components/access/admin-access-panel';
import BlogManagement from '@/admin/components/blog/blog-management';
import type { BlogView } from '@/admin/components/blog/blog-management';
import WorkspaceOverview from '@/admin/components/overview/workspace-overview';
import { previewUsers } from '@/admin/data/preview-users';
import UsersPanel from '@/admin/components/users/users-panel';
import WebsiteSettings from '@/admin/components/settings/website-settings';
import type { WebsiteSettingsView } from '@/admin/components/settings/website-settings';
import AdminLayout from '@/admin/layouts/admin-layout';
import type { WorkspaceView } from '@/admin/layouts/admin-layout';
import { dashboard, workspace } from '@/routes/admin';
import { accounts, permissions } from '@/routes/admin/access';

type Props = AdminAccessProps & {
    workspaceView?: WorkspaceView;
    workspaceSection?: AdminAccessView | BlogView | WebsiteSettingsView;
    activity?: AdminActivity[];
};

export default function Dashboard({
    workspaceView: view = 'Overview',
    workspaceSection,
    activity = [],
    ...access
}: Props) {
    const { auth } = usePage().props;
    const abilities = auth.admin?.permissions ?? [];
    const adminAccessView =
        view === 'Admin access'
            ? (workspaceSection as AdminAccessView)
            : 'accounts';
    const blogView = view === 'Blog' ? (workspaceSection as BlogView) : 'posts';
    const settingsView =
        view === 'Settings'
            ? (workspaceSection as WebsiteSettingsView)
            : 'company';
    const [users, setUsers] = useState(previewUsers);
    const [reviewRequest, setReviewRequest] = useState(0);
    const nextAccountNumber = useRef(previewUsers.length + 1);
    const pendingUsers = abilities.includes('users.view')
        ? users.filter((user) => user.status === 'Pending')
        : [];

    function nextUserId() {
        const id = 'U-' + String(nextAccountNumber.current).padStart(3, '0');
        nextAccountNumber.current += 1;
        return id;
    }

    function navigate(nextView: WorkspaceView) {
        setReviewRequest(0);
        const destinations = {
            Overview: dashboard(),
            Users: workspace('users'),
            'Admin access': abilities.includes('admins.view')
                ? accounts()
                : permissions(),
            Blog: workspace('blog'),
            Settings: workspace('settings'),
            'Login records': workspace('login-records'),
            'Admin audit logs': workspace('audit-logs'),
        };
        router.visit(destinations[nextView], { preserveState: true });
    }

    function reviewPending() {
        router.visit(workspace('users'), {
            preserveState: true,
            onSuccess: () => setReviewRequest((previous) => previous + 1),
        });
    }

    function navigateAdminAccess(section: AdminAccessView) {
        router.visit(section === 'accounts' ? accounts() : permissions(), {
            preserveState: true,
        });
    }

    function navigateBlog(tab: BlogView) {
        switchWorkspaceTab('blog', tab);
    }

    function navigateSettings(tab: WebsiteSettingsView) {
        switchWorkspaceTab('settings', tab);
    }

    function switchWorkspaceTab(
        section: 'blog' | 'settings',
        tab: BlogView | WebsiteSettingsView,
    ) {
        const destination = workspace(section, { query: { tab } });
        if (view !== (section === 'blog' ? 'Blog' : 'Settings')) {
            router.visit(destination, { preserveState: true });
            return;
        }

        router.cancelAll();
        if (workspaceSection === tab) return;

        router.push({
            url: destination.url,
            props: (current) => ({ ...current, workspaceSection: tab }),
            preserveState: true,
            encryptHistory: true,
        });
    }

    return (
        <AdminLayout
            view={view}
            onNavigate={navigate}
            adminAccessView={adminAccessView}
            onNavigateAdminAccess={navigateAdminAccess}
            blogView={blogView}
            onNavigateBlog={navigateBlog}
            settingsView={settingsView}
            onNavigateSettings={navigateSettings}
            pendingUsers={pendingUsers.length}
            onReviewPending={reviewPending}
        >
            <Head title={view + ' · Admin'}>
                <meta name="robots" content="noindex" />
            </Head>
            {view === 'Users' && (
                <UsersPanel
                    key={reviewRequest}
                    users={users}
                    setUsers={setUsers}
                    nextUserId={nextUserId}
                    initialStatus={reviewRequest ? 'Pending' : ''}
                />
            )}
            {view === 'Overview' && (
                <WorkspaceOverview
                    totalUsers={users.length}
                    pendingUsers={pendingUsers}
                    onViewPosts={
                        abilities.includes('blog.view')
                            ? () => navigateBlog('posts')
                            : undefined
                    }
                    onReviewPending={
                        abilities.includes('users.view')
                            ? reviewPending
                            : undefined
                    }
                    onViewAudit={
                        abilities.includes('logs.audit')
                            ? () => navigate('Admin audit logs')
                            : undefined
                    }
                />
            )}
            {view === 'Admin access' && (
                <AdminAccessPanel view={adminAccessView} {...access} />
            )}
            {view === 'Settings' && <WebsiteSettings view={settingsView} />}
            {view === 'Blog' && (
                <BlogManagement view={blogView} onNavigate={navigateBlog} />
            )}
            {view === 'Login records' && <LoginRecords activity={activity} />}
            {view === 'Admin audit logs' && (
                <AdminAuditLogs activity={activity} />
            )}
        </AdminLayout>
    );
}
