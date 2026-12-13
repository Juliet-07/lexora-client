import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { PortalSidebar } from "@/components/PortalSidebar";
import { useEffect, useRef, useState } from "react";
import { Bell, Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { fetchUnreadCount } from "@/lib/notifications-api";
import {
  playNotificationSound,
  isNotificationSoundMuted,
  setNotificationSoundMuted,
} from "@/lib/notification-sound";

interface PortalLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}

export function PortalLayout({ children, title, subtitle }: PortalLayoutProps) {
  // Real, live unread count — quietly refreshed in the background so
  // the dot stays current without needing to reopen the app.
  const { data: unread } = useQuery({
    queryKey: ["notifications-unread-count"],
    queryFn: fetchUnreadCount,
    // Quick enough that a new project message is heard within seconds, and
    // checked again the moment the client returns to the tab.
    refetchInterval: 20_000,
    refetchOnWindowFocus: true,
  });
  const hasUnread = (unread?.count ?? 0) > 0;

  // A chime plays only when the real unread count goes UP compared with the
  // last check — never on first load, and never just because something was
  // marked read. Browsers keep audio silent until the person has clicked
  // somewhere on the page once; that is a browser rule, not a fault.
  const previousCount = useRef<number | null>(null);
  useEffect(() => {
    if (unread == null) return;
    if (
      previousCount.current !== null &&
      unread.count > previousCount.current
    ) {
      playNotificationSound();
    }
    previousCount.current = unread.count;
  }, [unread]);

  const [muted, setMuted] = useState(() => {
    try {
      return isNotificationSoundMuted();
    } catch {
      return false;
    }
  });
  const toggleMuted = () => {
    const next = !muted;
    setMuted(next);
    try {
      setNotificationSoundMuted(next);
    } catch {
      /* storage unavailable — the choice just lasts for this visit */
    }
  };

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <PortalSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-16 flex items-center justify-between border-b bg-card px-4 lg:px-6 shrink-0">
            <div className="flex items-center gap-3">
              <SidebarTrigger className="text-muted-foreground" />
              <div>
                <h1 className="text-lg font-heading font-bold text-foreground">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-xs text-muted-foreground">{subtitle}</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                className="text-muted-foreground"
                title={
                  muted
                    ? "Unmute notification sound"
                    : "Mute notification sound"
                }
                aria-label={
                  muted
                    ? "Unmute notification sound"
                    : "Mute notification sound"
                }
                onClick={toggleMuted}
              >
                {muted ? (
                  <VolumeX className="h-4 w-4" />
                ) : (
                  <Volume2 className="h-4 w-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="relative text-muted-foreground"
                asChild
              >
                <Link to="/notifications">
                  <Bell className="h-4 w-4" />
                  {hasUnread && (
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive" />
                  )}
                </Link>
              </Button>
            </div>
          </header>
          <main className="flex-1 p-4 lg:p-6 overflow-auto">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
