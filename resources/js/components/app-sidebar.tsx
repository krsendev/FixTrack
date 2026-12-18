import { Link, usePage } from "@inertiajs/react";
import {
    ClipboardList,
    CreditCard,
    FileBarChart2,
    FolderTree,
    LayoutGrid,
    Package,
    PlusCircle,
    Search,
    Users,
    Wrench,
} from "lucide-react";
import AppLogo from "@/components/app-logo";
import { NavFooter } from "@/components/nav-footer";
import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar";
import { dashboard } from "@/routes";
import type { NavItem } from "@/types";

const footerNavItems: NavItem[] = [
    {
        title: "Lacak Tiket Publik",
        href: "/track",
        icon: Search,
    },
];

export function AppSidebar() {
    const { auth } = usePage().props;
    const role = auth.user?.role;

    const mainNavItems: NavItem[] = [
        {
            title: "Dashboard",
            href: dashboard(),
            icon: LayoutGrid,
        },
    ];

    if (role === "admin") {
        mainNavItems.push(
            {
                title: "Tiket Servis",
                href: "/admin/service-orders",
                icon: ClipboardList,
            },
            {
                title: "Kasir & Pembayaran",
                href: "/admin/payments",
                icon: CreditCard,
            },
            {
                title: "Laporan Servis",
                href: "/admin/service-reports",
                icon: FileBarChart2,
            },
            {
                title: "Kategori Perangkat",
                href: "/admin/device-categories",
                icon: FolderTree,
            },
            {
                title: "Katalog Jasa",
                href: "/admin/service-catalog",
                icon: Wrench,
            },
            {
                title: "Stok Sparepart",
                href: "/admin/spare-parts",
                icon: Package,
            },
            { title: "Data Teknisi", href: "/admin/technicians", icon: Users },
        );
    } else if (role === "technician") {
        mainNavItems.push(
            {
                title: "Tugas Servis",
                href: "/technician/service-orders",
                icon: Wrench,
            },
            {
                title: "Stok Sparepart",
                href: "/technician/spare-parts",
                icon: Package,
            },
        );
    } else {
        mainNavItems.push(
            {
                title: "Servis Saya",
                href: "/customer/service-orders",
                icon: ClipboardList,
            },
            {
                title: "Ajukan Servis",
                href: "/customer/service-orders/create",
                icon: PlusCircle,
            },
        );
    }

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
