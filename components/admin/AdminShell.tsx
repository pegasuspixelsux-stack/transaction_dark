"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Building2,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Shapes,
  SquareKanban,
  Users,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import { useAdmin } from "@/lib/admin/admin-context";
import type { Permission } from "@/lib/admin/rbac";
import { ROLE_LABELS } from "@/lib/admin/rbac";
import { initials } from "@/lib/admin/utils";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { Badge, Button, IconButton, Spinner } from "./ui";
import { MaintenanceProvider } from "@/lib/admin/maintenance-context";
import { MaintenanceSwitch } from "./MaintenanceSwitch";

interface NavItem {
  href: string;
  label: string;
  Icon: LucideIcon;
  requires?: Permission;
}

const NAV: NavItem[] = [
  { href: "/admin", label: "Resumen", Icon: LayoutDashboard },
  { href: "/admin/properties", label: "Propiedades", Icon: Building2 },
  { href: "/admin/zonas", label: "Zonas", Icon: MapPin, requires: "properties:write" },
  { href: "/admin/tipos", label: "Tipos de propiedad", Icon: Shapes, requires: "properties:write" },
  { href: "/admin/consultas", label: "Consultas", Icon: Inbox },
  { href: "/admin/leads", label: "Pipeline de consultas", Icon: SquareKanban },
  { href: "/admin/users", label: "Gestión de usuarios", Icon: Users, requires: "users:manage" },
];

const SETTINGS_ITEM: NavItem = {
  href: "/admin/settings",
  label: "Configuración del sitio",
  Icon: Settings,
  requires: "config:manage",
};

const MAINTENANCE_ITEM: NavItem = {
  href: "/admin/mantenimiento",
  label: "Página de mantenimiento",
  Icon: Wrench,
  requires: "config:manage",
};

const COLLAPSE_KEY = "transaction-admin-sidebar-collapsed";

export function AdminShell({
  brand,
  children,
}: {
  /** Saved agency name and logo, read on the server by the admin layout. */
  brand: { name: string; logoUrl: string };
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { status, user, can, logout } = useAdmin();
  // Safe to read storage here: the shell's first render is the spinner branch
  // on both server and client, so `collapsed` never affects hydrated markup.
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(COLLAPSE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (status === "ready" && !user) router.replace("/login");
  }, [status, user, router]);

  function toggleCollapsed() {
    setCollapsed((prev) => {
      try {
        localStorage.setItem(COLLAPSE_KEY, prev ? "0" : "1");
      } catch {
        // ignore
      }
      return !prev;
    });
  }

  if (status === "loading" || !user) {
    return <Spinner label={status === "loading" ? "Cargando" : "Redirigiendo al inicio de sesión"} />;
  }

  const items = NAV.filter((item) => !item.requires || can(item.requires));
  const showSettings = !SETTINGS_ITEM.requires || can(SETTINGS_ITEM.requires);
  const canMaintain = can("config:manage");

  const renderLink = ({ href, label, Icon }: NavItem) => {
    const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
    return (
      <Link
        key={href}
        href={href}
        title={label}
        aria-current={active ? "page" : undefined}
        onClick={() => setDrawerOpen(false)}
        className={cn(
          "flex min-h-11 items-center gap-3 rounded-lg px-3 text-body transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-admin-accent",
          collapsed && "lg:justify-center",
          active
            ? "bg-white/15 font-medium text-white"
            : "text-white/85 hover:bg-white/10 hover:text-white active:bg-white/15",
        )}
      >
        <Icon className={cn("size-5 shrink-0", active ? "text-sky-200" : "text-sky-300")} strokeWidth={1.75} aria-hidden />
        <span className={cn(collapsed && "lg:sr-only")}>{label}</span>
      </Link>
    );
  };

  return (
    <MaintenanceProvider enabled={canMaintain}>
    <div className="dash flex min-h-screen">
      {drawerOpen ? (
        <button
          type="button"
          aria-label="Cerrar menú"
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden"
        />
      ) : null}

      <aside
        id="admin-sidebar"
        className={cn(
          // Sidebar: the homepage's dark-mode navy (#0a1a2e, app/globals.css); admin-dark re-themes the controls inside it.
          "admin-dark fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-white/10 bg-[#0a1a2e] transition-transform duration-300 ease-out motion-reduce:transition-none lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          drawerOpen ? "translate-x-0" : "-translate-x-full",
          collapsed ? "lg:w-20" : "lg:w-64",
        )}
      >
        <div className={cn("flex h-16 items-center justify-between gap-2 px-5", collapsed && "lg:justify-center lg:px-2")}>
          <span className="flex min-w-0 items-center gap-2.5">
            {brand.logoUrl ? (
              <Image src={brand.logoUrl} alt="" width={96} height={28} className="h-7 w-auto max-w-24 shrink-0 object-contain" />
            ) : null}
            <span className={cn("truncate text-headline text-white", collapsed && "lg:sr-only")}>{brand.name}</span>
          </span>
          <IconButton
            label="Cerrar menú"
            className="lg:hidden"
            onClick={() => setDrawerOpen(false)}
          >
            <X className="size-5" aria-hidden />
          </IconButton>
        </div>

        <nav aria-label="Administración" className="flex-1 space-y-0.5 overflow-y-auto px-3 py-2">
          {items.map(renderLink)}
        </nav>

        <div className="space-y-0.5 border-t border-white/10 px-3 py-3">
          {canMaintain ? (
            <>
              <MaintenanceSwitch variant="nav" collapsed={collapsed} />
              {renderLink(MAINTENANCE_ITEM)}
            </>
          ) : null}
          {showSettings ? renderLink(SETTINGS_ITEM) : null}
          <button
            type="button"
            onClick={toggleCollapsed}
            aria-pressed={collapsed}
            aria-controls="admin-sidebar"
            title={collapsed ? "Expandir barra lateral" : "Contraer barra lateral"}
            className={cn(
              "hidden min-h-11 w-full items-center gap-3 rounded-lg px-3 text-body text-white/85 transition-colors duration-150 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:bg-white/15",
              "lg:flex",
              collapsed && "justify-center",
            )}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-5 text-sky-300" strokeWidth={1.75} aria-hidden />
            ) : (
              <PanelLeftClose className="size-5 text-sky-300" strokeWidth={1.75} aria-hidden />
            )}
            <span className={cn(collapsed && "sr-only")}>Contraer</span>
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-admin-line/70 bg-admin-bg/75 px-4 backdrop-blur-2xl backdrop-saturate-150 sm:px-6 lg:px-10">
          <IconButton
            label="Abrir menú"
            className="lg:hidden"
            aria-controls="admin-sidebar"
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen(true)}
          >
            <Menu className="size-5" aria-hidden />
          </IconButton>
          <div className="hidden lg:block" />

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-callout font-medium text-admin-ink">{user.fullName}</p>
              <p className="text-footnote text-admin-muted">{user.email}</p>
            </div>
            <span
              aria-hidden
              className="flex size-10 items-center justify-center rounded-full bg-slate-900/[0.08] text-footnote font-semibold"
            >
              {initials(user.fullName)}
            </span>
            <Badge tone="accent">{ROLE_LABELS[user.role]}</Badge>
            <Button
              onClick={() => {
                logout();
                router.replace("/login");
              }}
              aria-label="Cerrar sesión"
              className="px-3 sm:px-5"
            >
              <LogOut className="size-4" aria-hidden />
              <span className="hidden sm:inline">Cerrar sesión</span>
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-8 sm:px-6 lg:px-10 lg:pt-10">{children}</main>
      </div>
    </div>
    </MaintenanceProvider>
  );
}
