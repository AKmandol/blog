import { Link, usePage } from '@inertiajs/react';
import {
    ArrowUpRight,
    Bell,
    BookOpen,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    FileText,
    Folder,
    History,
    KeyRound,
    LayoutGrid,
    Link2,
    LogIn,
    Menu,
    Moon,
    Settings,
    ShieldCheck,
    Sun,
    Tag,
    Users,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import type { AdminAccessView } from '@/admin/components/access/admin-access-panel';
import type { BlogView } from '@/admin/components/blog/blog-management';
import { websiteSettingsSections } from '@/admin/components/settings/website-settings';
import type { WebsiteSettingsView } from '@/admin/components/settings/website-settings';
import { AdminPageBreadcrumbContext } from '@/admin/components/ui/admin-page-header';
import { AdminPageSkeleton } from '@/admin/components/ui/admin-loading';
import {
    AdminTableLoadingContext,
    usePendingAdminVisit,
} from '@/admin/hooks/use-admin-navigation';
import { Button } from '@/shared/components/ui/button';
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/shared/components/ui/collapsible';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
    SidebarProvider,
    useSidebar,
} from '@/shared/components/ui/sidebar';
import { UserMenuContent } from '@/admin/components/navigation/user-menu-content';
import { useAppearance } from '@/shared/hooks/use-appearance';
import { useInitials } from '@/shared/hooks/use-initials';
import { home } from '@/routes';

const navigation = [
    {
        label: 'Workspace',
        items: [
            { view: 'Overview', icon: LayoutGrid },
            { view: 'Users', icon: Users },
        ],
    },
    {
        label: 'Manage',
        items: [
            { view: 'Admin access', icon: KeyRound },
            { view: 'Blog', icon: BookOpen },
            { view: 'Settings', icon: Settings },
        ],
    },
    {
        label: 'Access & logs',
        items: [
            { view: 'Login records', icon: LogIn },
            { view: 'Admin audit logs', icon: History },
        ],
    },
] as const;

const blogMenu = [
    { id: 'categories', label: 'Categories', icon: Folder },
    { id: 'tags', label: 'Tags', icon: Tag },
    { id: 'post-tags', label: 'Post tags', icon: Link2 },
    { id: 'posts', label: 'Posts', icon: FileText },
] as const;

const adminAccessMenu = [
    { id: 'accounts', label: 'Accounts', icon: Users },
    { id: 'permissions', label: 'Permissions', icon: ShieldCheck },
] as const;

const menuButtonClass =
    'admin-sidebar-item h-10 gap-2.5 rounded-lg px-3 group-data-[collapsible=icon]:mx-auto data-[active=true]:bg-admin-sidebar-selected data-[active=true]:font-semibold data-[active=true]:text-admin-sidebar-selected-foreground';

export type WorkspaceView =
    (typeof navigation)[number]['items'][number]['view'];

const sectionPermissions: Record<WorkspaceView, string[]> = {
    Overview: [],
    Users: ['users.view'],
    'Admin access': ['admins.view', 'roles.view'],
    Blog: ['blog.view'],
    Settings: ['settings.view'],
    'Login records': ['logs.login'],
    'Admin audit logs': ['logs.audit'],
};

type Props = {
    view: WorkspaceView;
    onNavigate: (view: WorkspaceView) => void;
    adminAccessView: AdminAccessView;
    onNavigateAdminAccess: (view: AdminAccessView) => void;
    blogView: BlogView;
    onNavigateBlog: (view: BlogView) => void;
    settingsView: WebsiteSettingsView;
    onNavigateSettings: (view: WebsiteSettingsView) => void;
    pendingUsers: number;
    onReviewPending: () => void;
    children: ReactNode;
};

type SubmenuItem<Section extends string> = {
    id: Section;
    label: string;
    icon: LucideIcon;
};

function WorkspaceSubmenu<Section extends string>({
    label,
    icon: ParentIcon,
    items,
    active,
    selectedView,
    onNavigate,
}: {
    label: string;
    icon: LucideIcon;
    items: readonly SubmenuItem<Section>[];
    active: boolean;
    selectedView: Section;
    onNavigate: (view: Section) => void;
}) {
    const { isMobile, setOpenMobile, state } = useSidebar();

    function navigate(view: Section) {
        onNavigate(view);
        setOpenMobile(false);
    }

    if (!isMobile && state === 'collapsed') {
        return (
            <SidebarMenuItem>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <SidebarMenuButton
                            isActive={active}
                            aria-label={label}
                            tooltip={label}
                            className={menuButtonClass}
                        >
                            <ParentIcon />
                            <span>{label}</span>
                        </SidebarMenuButton>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                        side="right"
                        align="start"
                        sideOffset={8}
                        className="min-w-40"
                    >
                        {items.map(({ id, label, icon: Icon }) => (
                            <DropdownMenuItem
                                key={id}
                                aria-current={
                                    active && selectedView === id
                                        ? 'page'
                                        : undefined
                                }
                                className="aria-[current=page]:bg-admin-sidebar-selected aria-[current=page]:text-admin-sidebar-selected-foreground"
                                onSelect={() => navigate(id)}
                            >
                                <Icon /> {label}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuContent>
                </DropdownMenu>
            </SidebarMenuItem>
        );
    }

    return (
        <Collapsible asChild defaultOpen={active}>
            <SidebarMenuItem className="group/submenu">
                <CollapsibleTrigger asChild>
                    <SidebarMenuButton
                        isActive={active}
                        className={menuButtonClass}
                    >
                        <ParentIcon />
                        <span>{label}</span>
                        <ChevronRight className="ml-auto size-3.5 transition-transform group-data-[state=open]/submenu:rotate-90" />
                    </SidebarMenuButton>
                </CollapsibleTrigger>
                <CollapsibleContent>
                    <SidebarMenuSub className="mt-1 mr-1">
                        {items.map(({ id, label, icon: Icon }) => {
                            const selected = active && selectedView === id;

                            return (
                                <SidebarMenuSubItem key={id}>
                                    <SidebarMenuSubButton
                                        asChild
                                        isActive={selected}
                                        className="admin-sidebar-item h-8 w-full rounded-lg data-[active=true]:bg-admin-sidebar-selected data-[active=true]:font-semibold data-[active=true]:text-admin-sidebar-selected-foreground"
                                    >
                                        <button
                                            type="button"
                                            aria-current={
                                                selected ? 'page' : undefined
                                            }
                                            onClick={() => navigate(id)}
                                        >
                                            <Icon />
                                            <span>{label}</span>
                                        </button>
                                    </SidebarMenuSubButton>
                                </SidebarMenuSubItem>
                            );
                        })}
                    </SidebarMenuSub>
                </CollapsibleContent>
            </SidebarMenuItem>
        </Collapsible>
    );
}

function WorkspaceSidebar({
    view,
    onNavigate,
    adminAccessView,
    onNavigateAdminAccess,
    blogView,
    onNavigateBlog,
    settingsView,
    onNavigateSettings,
}: Pick<
    Props,
    | 'view'
    | 'onNavigate'
    | 'adminAccessView'
    | 'onNavigateAdminAccess'
    | 'blogView'
    | 'onNavigateBlog'
    | 'settingsView'
    | 'onNavigateSettings'
>) {
    const { isMobile, open, openMobile, setOpenMobile, toggleSidebar } =
        useSidebar();
    const { auth } = usePage().props;
    const permissions = auth.admin?.permissions ?? [];
    const groups = navigation
        .map((group) => ({
            ...group,
            items: group.items.filter(
                ({ view }) =>
                    view === 'Overview' ||
                    sectionPermissions[view].some((permission) =>
                        permissions.includes(permission),
                    ),
            ),
        }))
        .filter(({ items }) => items.length > 0);
    const expanded = isMobile ? openMobile : open;
    const toggleLabel = isMobile
        ? 'Close navigation'
        : expanded
          ? 'Collapse sidebar'
          : 'Expand sidebar';

    function navigate(nextView: WorkspaceView) {
        onNavigate(nextView);
        setOpenMobile(false);
    }

    return (
        <Sidebar collapsible="icon" className="border-sidebar-border">
            <SidebarHeader className="h-16 justify-center border-b border-sidebar-border px-3">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            className="h-11 gap-3 rounded-lg px-1.5 group-data-[collapsible=icon]:mx-auto group-data-[collapsible=icon]:p-0!"
                            onClick={() => navigate('Overview')}
                            tooltip="Lara React Blog"
                        >
                            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                                <BookOpen className="size-4" />
                            </span>
                            <span className="flex flex-col leading-tight">
                                <span className="font-semibold tracking-tight text-sidebar-accent-foreground">
                                    Lara React Blog
                                </span>
                                <span className="text-xs text-sidebar-foreground/80">
                                    Editorial desk
                                </span>
                            </span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="pt-3 pb-4 group-data-[collapsible=icon]:overflow-y-auto">
                <nav aria-label="Admin navigation" className="space-y-3">
                    {groups.map((group) => (
                        <SidebarGroup key={group.label} className="px-3">
                            <SidebarGroupLabel className="px-3 text-[0.6875rem] font-semibold tracking-wide text-sidebar-foreground/80">
                                {group.label}
                            </SidebarGroupLabel>
                            <SidebarMenu className="gap-1">
                                {group.items.map((item) => {
                                    if (item.view === 'Admin access') {
                                        return (
                                            <WorkspaceSubmenu
                                                key={item.view}
                                                label={item.view}
                                                icon={item.icon}
                                                items={adminAccessMenu.filter(
                                                    ({ id }) =>
                                                        permissions.includes(
                                                            id === 'accounts'
                                                                ? 'admins.view'
                                                                : 'roles.view',
                                                        ),
                                                )}
                                                active={view === item.view}
                                                selectedView={adminAccessView}
                                                onNavigate={
                                                    onNavigateAdminAccess
                                                }
                                            />
                                        );
                                    }

                                    if (item.view === 'Blog') {
                                        return (
                                            <WorkspaceSubmenu
                                                key={item.view}
                                                label={item.view}
                                                icon={item.icon}
                                                items={blogMenu}
                                                active={view === item.view}
                                                selectedView={blogView}
                                                onNavigate={onNavigateBlog}
                                            />
                                        );
                                    }

                                    if (item.view === 'Settings') {
                                        return (
                                            <WorkspaceSubmenu
                                                key={item.view}
                                                label={item.view}
                                                icon={item.icon}
                                                items={websiteSettingsSections}
                                                active={view === item.view}
                                                selectedView={settingsView}
                                                onNavigate={onNavigateSettings}
                                            />
                                        );
                                    }

                                    return (
                                        <SidebarMenuItem key={item.view}>
                                            <SidebarMenuButton
                                                isActive={view === item.view}
                                                aria-current={
                                                    view === item.view
                                                        ? 'page'
                                                        : undefined
                                                }
                                                aria-label={item.view}
                                                tooltip={item.view}
                                                className={menuButtonClass}
                                                onClick={() =>
                                                    navigate(item.view)
                                                }
                                            >
                                                <item.icon />
                                                <span>{item.view}</span>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    );
                                })}
                            </SidebarMenu>
                        </SidebarGroup>
                    ))}
                </nav>
            </SidebarContent>

            <SidebarMenu className="shrink-0 items-center pt-1 pb-4 md:pb-9">
                <SidebarMenuItem>
                    <SidebarMenuButton
                        type="button"
                        aria-label={toggleLabel}
                        aria-expanded={expanded}
                        tooltip={{
                            children: toggleLabel,
                            hidden: isMobile,
                        }}
                        className="size-11 justify-center rounded-full bg-sidebar-accent p-0 text-sidebar-accent-foreground group-data-[collapsible=icon]:p-0! hover:bg-admin-sidebar-selected hover:text-admin-sidebar-selected-foreground [&>svg]:size-6"
                        onClick={toggleSidebar}
                    >
                        {expanded ? (
                            <ChevronLeft aria-hidden="true" />
                        ) : (
                            <ChevronRight aria-hidden="true" />
                        )}
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>

            <SidebarFooter className="border-t border-sidebar-border px-3 py-3">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            asChild
                            tooltip="View website"
                            className="admin-sidebar-item h-10 gap-2.5 rounded-lg bg-sidebar-accent/75 px-3 group-data-[collapsible=icon]:mx-auto"
                        >
                            <Link href={home()} aria-label="View website">
                                <ArrowUpRight />
                                <span>View website</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
        </Sidebar>
    );
}

function WorkspaceToolbar({
    pendingUsers,
    onReviewPending,
}: Pick<Props, 'pendingUsers' | 'onReviewPending'>) {
    const { auth } = usePage().props;
    const { openMobile, toggleSidebar } = useSidebar();
    const { updateAppearance } = useAppearance();
    const getInitials = useInitials();

    return (
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-2 border-b bg-card/95 px-3 backdrop-blur-md sm:px-4 md:justify-end xl:px-5">
            <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Open navigation"
                aria-expanded={openMobile}
                className="rounded-lg bg-card text-muted-foreground md:hidden"
                onClick={toggleSidebar}
            >
                <Menu />
            </Button>
            <div className="flex items-center gap-1 sm:gap-2">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="relative"
                            aria-label={
                                pendingUsers
                                    ? `Notifications, ${pendingUsers} pending accounts`
                                    : 'Notifications'
                            }
                        >
                            <Bell />
                            {pendingUsers > 0 && (
                                <span className="absolute top-2 right-2 size-1.5 rounded-full bg-teal-600 ring-2 ring-background dark:bg-teal-400" />
                            )}
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-60">
                        <DropdownMenuLabel>Notifications</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {pendingUsers ? (
                            <DropdownMenuItem onSelect={onReviewPending}>
                                <Users />
                                {pendingUsers}{' '}
                                {pendingUsers === 1 ? 'user' : 'users'} pending
                                review
                            </DropdownMenuItem>
                        ) : (
                            <p className="px-2 py-2 text-sm text-muted-foreground">
                                No pending users.
                            </p>
                        )}
                    </DropdownMenuContent>
                </DropdownMenu>
                <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Toggle color theme"
                    onClick={() =>
                        updateAppearance(
                            document.documentElement.classList.contains('dark')
                                ? 'light'
                                : 'dark',
                        )
                    }
                >
                    <Sun className="hidden dark:block" />
                    <Moon className="dark:hidden" />
                </Button>
                {auth.user && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="ghost"
                                className="ml-1 max-w-48 gap-2 rounded-lg border bg-card px-1.5 sm:ml-2 sm:px-2"
                                aria-label="Account menu"
                            >
                                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-teal-100 text-xs font-semibold text-teal-900 dark:bg-teal-950 dark:text-teal-200">
                                    {getInitials(auth.user.name)}
                                </span>
                                <span className="hidden truncate sm:inline">
                                    {auth.user.name}
                                </span>
                                <ChevronDown className="size-3 text-muted-foreground" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="min-w-52">
                            <UserMenuContent
                                user={auth.user}
                                role={auth.admin?.role}
                            />
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
            </div>
        </header>
    );
}

export default function AdminLayout({
    view,
    onNavigate,
    adminAccessView,
    onNavigateAdminAccess,
    blogView,
    onNavigateBlog,
    settingsView,
    onNavigateSettings,
    pendingUsers,
    onReviewPending,
    children,
}: Props) {
    const { sidebarOpen } = usePage().props;
    const pending = usePendingAdminVisit();
    const loadingPage = pending !== null && !pending.retainTable;
    const submenuLabels: Partial<Record<WorkspaceView, string>> = {
        Blog: blogMenu.find(({ id }) => id === blogView)?.label,
        'Admin access': adminAccessMenu.find(({ id }) => id === adminAccessView)
            ?.label,
        Settings: websiteSettingsSections.find(({ id }) => id === settingsView)
            ?.label,
    };
    const activeSection = submenuLabels[view];
    const breadcrumb = activeSection
        ? ['Admin', view, activeSection]
        : ['Admin', view];

    return (
        <SidebarProvider
            className="admin-workspace"
            defaultOpen={sidebarOpen}
            style={
                {
                    '--sidebar-width': '16.5rem',
                    '--sidebar-width-icon': '4rem',
                } as CSSProperties
            }
        >
            <WorkspaceSidebar
                view={view}
                onNavigate={onNavigate}
                adminAccessView={adminAccessView}
                onNavigateAdminAccess={onNavigateAdminAccess}
                blogView={blogView}
                onNavigateBlog={onNavigateBlog}
                settingsView={settingsView}
                onNavigateSettings={onNavigateSettings}
            />
            <SidebarInset className="min-w-0 bg-background">
                <WorkspaceToolbar
                    pendingUsers={pendingUsers}
                    onReviewPending={onReviewPending}
                />
                <p role="status" className="sr-only">
                    {pending && 'Loading ' + pending.name}
                </p>
                <div
                    aria-busy={pending !== null}
                    className="w-full min-w-0 px-3 py-5 sm:px-4 sm:py-6 xl:px-5"
                >
                    {loadingPage && (
                        <AdminPageSkeleton layout={pending.layout} />
                    )}
                    <AdminPageBreadcrumbContext.Provider value={breadcrumb}>
                        <AdminTableLoadingContext.Provider
                            value={pending?.retainTable ?? false}
                        >
                            <div hidden={loadingPage}>{children}</div>
                        </AdminTableLoadingContext.Provider>
                    </AdminPageBreadcrumbContext.Provider>
                </div>
            </SidebarInset>
        </SidebarProvider>
    );
}
