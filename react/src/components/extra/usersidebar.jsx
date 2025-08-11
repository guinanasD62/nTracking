import { cn } from "@/lib/utils";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import { Button, buttonVariants } from "@ui/button";
import { Badge } from "@ui/badge";
import { Separator } from "@ui/separator";
import { IoTicket } from "react-icons/io5";

import { BarChartIcon, LayersIcon } from "@radix-ui/react-icons";
import { TeamSwitcher } from "../layout/team-switcher";

export function UserSidebar({ className, open, setOpen }) {
  const location = useLocation();
  const navigate = useNavigate(); // Hook for navigation
  const [currentRoute, setCurrentRoute] = useState("");
  // const [isCollapsed, setIsCollapsed] = useState(false);
  const isCollapsed = false;

  const handleOnClick = () => {
    if (open) {
      setOpen(false);
    }
  };
  const [localdash, setloaddash] = useState(false);

  useEffect(() => {
    // console.log("Current Route:", location.pathname);
    setCurrentRoute(location.pathname);
    // Check if already navigated to user dashboard
    if (localStorage.getItem("USERTYPE") === "USER" && !localdash) {
      setloaddash(true); // Ensure it only runs once
      navigate("/userdashboard", { replace: true }); // Use replace to prevent navigating back
    }
  }, [location.pathname, localdash, navigate]); // Ensure dependencies are correct

  const navItems = [
    {
      name: "Dashboard",
      href: "/userdashboard",
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="mr-2 h-4 w-4"
        >
          <rect width="7" height="7" x="3" y="3" rx="1" />
          <rect width="7" height="7" x="14" y="3" rx="1" />
          <rect width="7" height="7" x="14" y="14" rx="1" />
          <rect width="7" height="7" x="3" y="14" rx="1" />
        </svg>
      ),
    },
    {
      name: "Raise Ticket",
      href: "/user-raise-ticket",
      icon: <IoTicket className="mr-2 h-4 w-4 " />,
    },
  ];

  return (
    <div className={cn("pb-3", className)}>
      <div className="space-y-4">
        <div className="px-3 py-2">
          <Separator />
          <div className="space-y-1">
            {navItems.map((item) => (
              <Link key={item.name} to={item.href}>
                <Button
                  onClick={handleOnClick}
                  variant={
                    currentRoute.includes(item.href) ? "default" : "ghost"
                  }
                  className={cn(
                    buttonVariants({
                      variant: currentRoute.includes(item.href)
                        ? "default"
                        : "ghost",
                      size: "icon",
                    }),
                    "w-full justify-start",
                    currentRoute.includes(item.href) &&
                      "dark:bg-muted dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-white"
                  )}
                >
                  {item.icon}
                  <span
                    className={
                      currentRoute.includes(item.href)
                        ? "font-semibold"
                        : "font-medium"
                    }
                  >
                    {item.name}
                  </span>
                  {item.notif && (
                    <Badge className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full">
                      {item.notif}
                    </Badge>
                  )}
                </Button>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
