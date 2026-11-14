import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { Link, usePage } from '@inertiajs/react';
import { BookOpen, ClipboardList, Library, LayoutGrid, Users } from 'lucide-react';

export function AppSidebar() {
    // Shared props dari HandleInertiaRequests: auth.user.role
    const { auth } = usePage().props as unknown as { auth: { user: { role?: string } } };
    const isAdmin = auth.user?.role === 'admin';

    // Menu umum (admin & user)
    const items = [
        { title: 'Dashboard', href: '/dashboard', icon: LayoutGrid },
        { title: 'Daftar Buku', href: '/buku', icon: BookOpen },
        { title: 'Peminjaman', href: '/peminjaman', icon: ClipboardList },
        // Menu khusus admin
        ...(isAdmin ? [{ title: 'Manajemen User', href: '/users', icon: Users }] : []),
    ];

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <Library className="size-5" />
                                <span className="font-semibold">SiPustaka</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={items} />
            </SidebarContent>

            <SidebarFooter>
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
