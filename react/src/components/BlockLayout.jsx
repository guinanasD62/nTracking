import { Link, useLocation, matchPath } from "react-router-dom";
import { useEffect, useState } from "react";
import { Bell, Menu, Search } from "lucide-react";
import { Button } from "@ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@ui/sheet";
import { Input } from "@ui/input";
import { Sidebar } from "./extra/sidebar";
import Logout from "./layout/Logout";
import { UserSidebar } from "./extra/usersidebar";
import ProjectSidebar from "./extra/project-mngt-sidebar";
import { SidebarProvider, useSidebar } from "@/context/PMSidebarContext";

export const description =
  "A products dashboard with a sidebar navigation and a main content area. The dashboard has a header with a search input and a user menu. The sidebar has a logo, navigation links, and a card with a call to action. The main content area shows an empty state with a call to action.";

export const iframeHeight = "800px";

export const containerClassName = "w-full h-full";
console.log("localStorage==", localStorage);

const TopbarHome = () => {
  return (
    <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
      <Link href="/" className="flex items-center gap-1 font-semxibold">
        <img src={"/nt-logo.png"} className="h-6" alt="NT-Logo" />
        <span className="ml-1 hidden font-bold sm:inline-block">nTrac</span>
        {localStorage.getItem("USERTYPE") === "USER" ? (
          <>
            <span className="hidden font-normal sm:inline-block">User</span>
          </>
        ) : localStorage.getItem("USERTYPE") === "ADMIN" ? (
          <>
            <span className="hidden font-normal sm:inline-block">Admin</span>
          </>
        ) : localStorage.getItem("USERTYPE") === "C-LEVEL" ? (
          <>
            <span className="hidden font-normal sm:inline-block">Admin</span>
          </>
        ) : localStorage.getItem("USERTYPE") === "BU" ? (
          <>
            <span className="hidden font-normal sm:inline-block">Admin</span>
          </>
        ) : localStorage.getItem("USERTYPE") === "SUPERADMIN" ? (
          <>
            <span className="hidden font-normal sm:inline-block">Admin</span>
          </>
        ) : (
          <>
            <span className="hidden font-normal sm:inline-block">Unknown</span>
          </>
        )}
      </Link>
      <Button variant="outline" size="icon" className="ml-auto h-8 w-8">
        <Bell className="h-4 w-4" />
        <span className="sr-only">Toggle notifications</span>
      </Button>
    </div>
  );
};

// 🧠 Inner layout that consumes context
function BlockLayoutContent({ children }) {
  const location = useLocation();
  const [currentRoute, setCurrentRoute] = useState("");
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { sidebarCollapsed, setSidebarCollapsed } = useSidebar();

  useEffect(() => {
    setCurrentRoute(location.pathname);
  }, [location]);

  const isInPmArea = Boolean(
    matchPath({ path: "/project-management/*", end: false }, pathname)
  );
  const isPmSettings = Boolean(
    matchPath("/project-management/:projectId/settings/*", pathname)
  );

  const gridCols = (() => {
    if (isInPmArea || isPmSettings) {
      return sidebarCollapsed
        ? "md:grid-cols-[220px_64px_1fr] lg:grid-cols-[280px_64px_1fr]"
        : "md:grid-cols-[220px_256px_1fr] lg:grid-cols-[280px_256px_1fr]";
    }
    return "md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]";
  })();

  return (
    <div className={`grid min-h-screen w-full ${gridCols}`}>
      {/* Left Sidebar */}
      <div className="hidden border-r bg-muted/40 md:block">
        <div className="flex h-full max-h-screen flex-col gap-2">
          <TopbarHome />
          {["ADMIN", "BU", "C-LEVEL", "SUPERADMIN"].includes(
            localStorage.getItem("USERTYPE")
          ) ? (
            <Sidebar />
          ) : (
            <UserSidebar />
          )}
        </div>
      </div>

      {/* Project Sidebar */}
      {(isInPmArea || isPmSettings) && (
        <div
          className={`hidden md:block border-r bg-muted/40 transition-all duration-300 ease-in-out ${
            sidebarCollapsed ? "w-[64px]" : "w-[256px]"
          }`}
        >
          <ProjectSidebar
            isSettings={isPmSettings}
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-col">
        <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6">
          <Sheet open={open} onOpenChange={() => setOpen(!open)}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="shrink-0 md:hidden"
                onClick={() => setOpen(!open)}
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="flex flex-col">
              <TopbarHome />
              <Sidebar open={open} setOpen={setOpen} />
            </SheetContent>
          </Sheet>
          <div className="w-full flex-1">
            <form>
              <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Search anything..."
                  className="w-full appearance-none bg-background pl-8 shadow-none md:w-2/3 lg:w-1/3"
                />
              </div>
            </form>
          </div>
          <Logout />
        </header>

        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function BlockLayout({ children }) {
  return (
    <SidebarProvider>
      <BlockLayoutContent>{children}</BlockLayoutContent>
    </SidebarProvider>
  );
}
