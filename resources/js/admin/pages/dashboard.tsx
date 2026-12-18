import { Head } from '@inertiajs/react';
import { useRef, useState } from 'react';
import {
    AdminAuditLogs,
    LoginRecords,
} from '@/admin/components/logs/activity-logs';
import AdminAccessPanel from '@/admin/components/access/admin-access-panel';
import type { AdminAccessView } from '@/admin/components/access/admin-access-panel';
import BlogManagement from '@/admin/components/blog/blog-management';
import type { BlogView } from '@/admin/components/blog/blog-management';
import WorkspaceOverview from '@/admin/components/overview/workspace-overview';
import { previewUsers } from '@/admin/data/preview-users';
import UsersPanel from '@/admin/components/users/users-panel';
import WebsiteSettings from '@/admin/components/settings/website-settings';
import type { WebsiteSettingsView } from '@/admin/components/settings/website-settings';
import AdminLayout from '@/admin/layouts/admin-layout';
import type { WorkspaceView } from '@/admin/layouts/admin-layout';

export default function Dashboard() {
    const [view, setView] = useState<WorkspaceView>('Overview');
    const [adminAccessView, setAdminAccessView] =
        useState<AdminAccessView>('accounts');
    const [blogView, setBlogView] = useState<BlogView>('posts');
    const [settingsView, setSettingsView] =
        useState<WebsiteSettingsView>('company');
    const [users, setUsers] = useState(previewUsers);
    const [reviewRequest, setReviewRequest] = useState(0);
    const nextAccountNumber = useRef(previewUsers.length + 1);
    const pendingUsers = users.filter((user) => user.status === 'Pending');

    function nextUserId() {
        const id = 'U-' + String(nextAccountNumber.current).padStart(3, '0');
        nextAccountNumber.current += 1;

        return id;
    }

    function navigate(nextView: WorkspaceView) {
        if (nextView !== view) {
            setReviewRequest(0);
            setView(nextView);
            window.scrollTo({ top: 0 });
        }
    }

    function reviewPending() {
        setView('Users');
        setReviewRequest((previous) => previous + 1);
        window.scrollTo({ top: 0 });
    }

    function navigateBlog(nextView: BlogView) {
        setBlogView(nextView);
        if (view !== 'Blog') {
            navigate('Blog');
        } else if (blogView !== nextView) {
            window.scrollTo({ top: 0 });
        }
    }

    function navigateAdminAccess(nextView: AdminAccessView) {
        setAdminAccessView(nextView);
        if (view !== 'Admin access') {
            navigate('Admin access');
        } else if (adminAccessView !== nextView) {
            window.scrollTo({ top: 0 });
        }
    }

    function navigateSettings(nextView: WebsiteSettingsView) {
        setSettingsView(nextView);
        if (view !== 'Settings') {
            navigate('Settings');
        } else if (settingsView !== nextView) {
            window.scrollTo({ top: 0 });
        }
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
            <Head title={`${view} · Admin`} />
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
                    onViewPosts={() => navigateBlog('posts')}
                    onReviewPending={reviewPending}
                    onViewAudit={() => navigate('Admin audit logs')}
                />
            )}
            {view === 'Admin access' && (
                <AdminAccessPanel view={adminAccessView} />
            )}
            {view === 'Settings' && <WebsiteSettings view={settingsView} />}
            {view === 'Blog' && (
                <BlogManagement view={blogView} onNavigate={navigateBlog} />
            )}
            {view === 'Login records' && <LoginRecords />}
            {view === 'Admin audit logs' && <AdminAuditLogs />}
        </AdminLayout>
    );
}
