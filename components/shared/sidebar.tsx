"use client";

import {
  LayoutDashboard,
  Package,
  BadgeDollarSign,
  HandCoins,
  SendToBack,
  UsersRound,
  Siren,
  BanknoteArrowDown,
  ClipboardPlus,
  Store,
} from "lucide-react";

import { usePathname } from "next/navigation";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import { cn } from "@/lib/utils";
import Link from "next/link";

// Menu items.
const items = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Inventario",
    url: "/inventory",
    icon: Package,
  },
  {
    title: "Ventas",
    url: "/sales",
    icon: BadgeDollarSign,
  },
  {
    title: "Deudas",
    url: "/debts",
    icon: HandCoins,
  },
  {
    title: "Pedidos",
    url: "/orders",
    icon: SendToBack,
  },
  {
    title: "Negociantes",
    url: "/stockists",
    icon: UsersRound,
  },
  {
    title: "Fallas",
    url: "/failures",
    icon: Siren,
  },
  {
    title: "Gastos",
    url: "/expenses",
    icon: BanknoteArrowDown,
  },
  {
    title: "Reportes",
    url: "/reports",
    icon: ClipboardPlus,
  },
];

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar>
      <SidebarContent>
        <header className="px-6 py-4.5 border-b border-border-custom flex items-center gap-2 text-sidebar-custom bg-fondo-cards">
          <Store />
          <p className="text-2xl font-semibold">Danilo Contigo</p>
        </header>
        <SidebarGroup>
          <SidebarGroupContent className="p-2">
            <SidebarMenu>
              {items.map((item) => {
                const isActive = !!pathname && pathname === item.url;
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                      className={cn(
                        "px-4 text-base font-semibold hover:text-primary-blue hover:bg-primary-blue/10",
                        isActive
                          ? "bg-primary-blue/10! text-primary-blue!"
                          : "text-sidebar-custom"
                      )}
                    >
                      <Link href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
