import { Link, router } from '@inertiajs/react';
import { LogOut, ShieldCheck } from 'lucide-react';
import {
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
} from '@/shared/components/ui/dropdown-menu';
import { UserInfo } from '@/admin/components/navigation/user-info';
import { useMobileNavigation } from '@/admin/hooks/use-mobile-navigation';
import { logout } from '@/routes';
import { show as security } from '@/routes/admin/security';
import type { User } from '@/shared/types';

type Props = {
    user: User;
    role?: string;
};

export function UserMenuContent({ user, role }: Props) {
    const cleanup = useMobileNavigation();

    const handleLogout = () => {
        cleanup();
        router.flushAll();
    };

    return (
        <>
            <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                    <UserInfo user={user} showEmail={true} />
                </div>
                {role && (
                    <p className="px-2 pb-1 text-xs text-muted-foreground">
                        {role}
                    </p>
                )}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
                <Link href={security()} onClick={cleanup}>
                    <ShieldCheck /> Change password
                </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
                <Link
                    className="block w-full cursor-pointer"
                    href={logout()}
                    as="button"
                    onClick={handleLogout}
                    data-test="logout-button"
                >
                    <LogOut className="mr-2" />
                    Log out
                </Link>
            </DropdownMenuItem>
        </>
    );
}
