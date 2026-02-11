"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  LayoutDashboard,
  RefreshCw,
  CreditCard,
  Landmark,
  BarChart3,
  Bell,
  Settings,
  Menu,
  IndianRupee,
} from "lucide-react";
import { useState } from "react";

const navItems = [
  { label: "Dashboard", href: "/", icon: LayoutDashboard },
  { label: "Subscriptions", href: "/subscriptions", icon: RefreshCw },
  { label: "Credit Cards", href: "/credit-cards", icon: CreditCard },
  { label: "Loans & EMIs", href: "/loans", icon: Landmark },
  { label: "Analytics", href: "/analytics", icon: BarChart3 },
  { label: "Reminders", href: "/reminders", icon: Bell },
  { label: "Settings", href: "/settings", icon: Settings },
];

function NavLinks({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex flex-col gap-1 px-3">
      {navItems.map((item) => {
        const isActive =
          item.href === "/"
            ? pathname === "/"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
              isActive
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:border-r lg:bg-sidebar lg:text-sidebar-foreground">
      {/* Logo */}
      <div className="flex h-16 items-center gap-2.5 border-b px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <IndianRupee className="h-4 w-4" />
        </div>
        <div>
          <h1 className="text-sm font-bold tracking-tight">FinTracker</h1>
          <p className="text-[10px] text-muted-foreground leading-none">
            Personal Finance
          </p>
        </div>
      </div>

      {/* Nav */}
      <div className="flex-1 overflow-y-auto py-4">
        <NavLinks pathname={pathname} />
      </div>

      {/* Footer */}
      <div className="border-t p-4">
        <div className="rounded-lg bg-accent/50 p-3">
          <p className="text-xs font-medium">Pro Tip</p>
          <p className="text-[10px] text-muted-foreground mt-0.5 leading-relaxed">
            Keep your payment info updated for accurate tracking.
          </p>
        </div>
      </div>
    </aside>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden flex items-center h-14 border-b px-4 bg-sidebar">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="mr-2">
            <Menu className="h-5 w-5" />
            <span className="sr-only">Toggle menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <div className="flex h-14 items-center gap-2.5 border-b px-6">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <IndianRupee className="h-4 w-4" />
            </div>
            <h1 className="text-sm font-bold tracking-tight">FinTracker</h1>
          </div>
          <div className="py-4">
            <NavLinks
              pathname={pathname}
              onNavigate={() => setOpen(false)}
            />
          </div>
        </SheetContent>
      </Sheet>
      <div className="flex items-center gap-2">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <IndianRupee className="h-3.5 w-3.5" />
        </div>
        <span className="text-sm font-bold">FinTracker</span>
      </div>
    </div>
  );
}
