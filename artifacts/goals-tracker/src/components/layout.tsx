import { Link, useLocation } from "wouter";
import { CheckCircle2, History, LineChart, Target, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { useMemo } from "react";
import { format } from "date-fns";
import { useClerk, useUser } from "@clerk/react";
import { Button } from "@/components/ui/button";

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const { signOut } = useClerk();
  const { user } = useUser();

  const basePath = import.meta.env.BASE_URL?.replace(/\/$/, "") || "";

  const navItems = [
    { href: "/today", label: "Today", icon: Target },
    { href: "/history", label: "History", icon: History },
    { href: "/reports", label: "Reports", icon: LineChart },
  ];

  const currentDate = useMemo(() => format(new Date(), "EEEE, MMMM d"), []);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "A fresh morning to begin.";
    if (hour < 17) return "Keep the momentum going.";
    return "Reflect on a day well spent.";
  }, []);

  const firstName = user?.firstName || user?.emailAddresses?.[0]?.emailAddress?.split("@")[0] || "there";

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row selection:bg-primary/20 selection:text-primary">
      <aside className="w-full md:w-72 lg:w-80 border-b md:border-b-0 md:border-r border-border bg-sidebar relative p-6 flex flex-col gap-8 shrink-0 shadow-sm z-10 before:absolute before:right-0 before:top-0 before:bottom-0 before:w-[2px] before:bg-gradient-to-b before:from-transparent before:via-primary/20 before:to-transparent">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3 text-primary">
            <CheckCircle2 className="w-7 h-7 stroke-[2.5]" />
            <span className="font-serif font-bold text-2xl text-foreground tracking-tight">
              Intentions
            </span>
          </div>
          <span className="text-sm text-muted-foreground font-medium ml-10">
            {currentDate}
          </span>
        </div>

        <nav className="flex md:flex-col gap-3 overflow-x-auto md:overflow-visible pb-2 md:pb-0">
          {navItems.map((item) => {
            const isActive = location === item.href;
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="flex-shrink-0 group">
                <div
                  data-testid={`nav-${item.label.toLowerCase()}`}
                  className={cn(
                    "flex items-center gap-4 px-5 py-3.5 rounded-2xl transition-all duration-300 font-semibold text-[15px]",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-md shadow-primary/20 scale-[1.02]"
                      : "text-muted-foreground hover:bg-accent hover:text-accent-foreground hover:scale-[1.01]"
                  )}
                >
                  <Icon className={cn("w-5 h-5 transition-transform duration-300", isActive ? "scale-110" : "group-hover:scale-110")} />
                  <span>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto hidden md:flex flex-col gap-4 pt-6 border-t border-border/50">
          <p className="text-sm font-medium text-muted-foreground italic font-serif">
            {greeting}
          </p>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              {user?.imageUrl ? (
                <img
                  src={user.imageUrl}
                  alt={firstName}
                  className="w-7 h-7 rounded-full object-cover shrink-0"
                />
              ) : (
                <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                  <span className="text-xs font-bold text-primary">{firstName[0]?.toUpperCase()}</span>
                </div>
              )}
              <span className="text-sm font-medium text-foreground truncate">{firstName}</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => signOut({ redirectUrl: basePath || "/" })}
              className="text-muted-foreground hover:text-destructive shrink-0"
              data-testid="button-sign-out"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-6 md:p-10 lg:p-14 overflow-y-auto relative">
        <div className="max-w-4xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
