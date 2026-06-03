import { useState } from "react";
import { Outlet, Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard, Users, Package, UserSquare, Wallet, AlertOctagon,
  GraduationCap, BarChart3, Bell, Activity, Settings, Search, Menu, X, LogOut,
  Home, Layers, HelpCircle, Scale,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";

const nav = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/runners", label: "Runners", icon: Users },
  // { to: "/admin/orders", label: "Orders", icon: Package },
  // { to: "/admin/customers", label: "Customers", icon: UserSquare },
  // { to: "/admin/payments", label: "Payments", icon: Wallet },
  // { to: "/admin/disputes", label: "Disputes", icon: AlertOctagon },
] as const;

const contentNav = [
  { to: "/admin/content", label: "Homepage", icon: Home, exact: true },
  { to: "/admin/content/pages", label: "Pages", icon: Layers },
  { to: "/admin/content/faq", label: "FAQ", icon: HelpCircle },
  { to: "/admin/content/legal", label: "Legal", icon: Scale },
] as const;

const nav2 = [
  { to: "/admin/onboarding", label: "Runner Onboarding", icon: GraduationCap },
  // { to: "/admin/reports", label: "Reports", icon: BarChart3 },
  // { to: "/admin/notifications", label: "Notifications", icon: Bell },
  // { to: "/admin/activity", label: "Activity Logs", icon: Activity },
  { to: "/admin/settings", label: "Settings", icon: Settings },
] as const;

function NavLink({ to, label, icon: Icon, exact }: { to: string; label: string; icon: typeof Users; exact?: boolean }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const active = exact ? path === to : path === to || path.startsWith(to + "/");
  return (
    <Link
      to={to}
      className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
        active
          ? "bg-accent/15 text-foreground shadow-soft"
          : "text-muted-foreground hover:bg-muted hover:text-foreground"
      }`}
    >
      <Icon className={`h-4 w-4 ${active ? "text-accent-foreground" : ""}`} style={active ? { color: "var(--primary)" } : undefined} />
      <span>{label}</span>
      {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-accent" />}
    </Link>
  );
}

function SidebarContent() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const initial = (user?.email ?? "A")[0].toUpperCase();

  const handleSignOut = async () => {
    await signOut();
    toast.success("Signed out");
    navigate({ to: "/login" });
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-6">
        <Logo />
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-6">
        <p className="px-3 pb-2 pt-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Main</p>
        <nav className="space-y-1">
          {nav.map((n) => <NavLink key={n.to} {...n} />)}
        </nav>
        <p className="px-3 pb-2 pt-6 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Content</p>
        <nav className="space-y-1">
          {contentNav.map((n) => <NavLink key={n.to} {...n} />)}
        </nav>
        <p className="px-3 pb-2 pt-6 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">System</p>
        <nav className="space-y-1">
          {nav2.map((n) => <NavLink key={n.to} {...n} />)}
        </nav>
      </div>
      <div className="border-t border-border p-4">
        <div className="flex items-center gap-3 rounded-xl bg-muted/40 p-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-primary-foreground text-sm font-semibold">{initial}</div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{user?.email ?? "Admin"}</p>
            <p className="truncate text-xs text-muted-foreground">Super Admin</p>
          </div>
          <button onClick={handleSignOut} aria-label="Sign out" className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-background hover:text-foreground">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminLayout() {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex min-h-screen bg-muted/20">
      {/* Desktop sidebar */}
      <aside className="hidden w-72 shrink-0 border-r border-border bg-sidebar lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-foreground/30" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 border-r border-border bg-sidebar">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border">
              <X className="h-4 w-4" />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/80 px-4 backdrop-blur lg:px-8">
          <button onClick={() => setOpen(true)} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border lg:hidden">
            <Menu className="h-4 w-4" />
          </button>
          <div className="relative hidden max-w-md flex-1 md:block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Search orders, runners, customers..." className="h-10 rounded-xl pl-9" />
          </div>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="icon" className="rounded-xl">
              <Bell className="h-4 w-4" />
            </Button>
            <Link to="/" className="hidden text-sm text-muted-foreground hover:text-foreground sm:inline">View site</Link>
          </div>
        </header>
        <main className="flex-1 px-4 py-6 lg:px-8 lg:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
