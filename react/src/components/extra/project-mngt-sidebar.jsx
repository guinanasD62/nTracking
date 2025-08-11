import React, { useState } from "react";
import { Link, useParams, useLocation } from "react-router-dom";
import { Separator } from "../ui/separator";
import {
  IoHomeOutline,
  IoMailOutline,
  IoListOutline,
  IoEyeOutline,
  IoAnalyticsOutline,
  IoBriefcaseOutline,
  IoArchiveOutline,
  IoSettingsOutline,
  IoPeopleOutline,
  IoGitBranchOutline,
  IoChevronBackOutline,
  IoChevronForwardOutline,
} from "react-icons/io5";
import { MdLabelImportantOutline } from "react-icons/md";
import { PiFoldersDuotone } from "react-icons/pi";

export default function ProjectSidebar({
  isSettings,
  collapsed,
  onToggleCollapse,
}) {
  const { projectId } = useParams();
  const { pathname } = useLocation();
  // const [collapsed, setCollapsed] = useState(false);

  const baseNav = [
    { icon: <IoHomeOutline />, name: "Home", to: "/project-management/home" },
    // { icon: <IoMailOutline />, name: "Inbox", to: "/project-management/inbox" },
    {
      icon: <IoListOutline />,
      name: "Projects",
      to: "/project-management/project",
    },
    // { icon: <IoEyeOutline />, name: "Views", to: "/project-management/view" },
    {
      icon: <IoAnalyticsOutline />,
      name: "Analytics",
      to: "/project-management/pm-analytics",
    },
    {
      icon: <IoBriefcaseOutline />,
      name: "Your-work",
      to: "/project-management/work",
    },
    {
      icon: <IoArchiveOutline />,
      name: "Archives",
      to: "/project-management/archives",
    },
  ];

  const settingsNav = [
    // { icon: <PiFoldersDuotone />, name: "Work Items", section: "issues" },
    { icon: <IoSettingsOutline />, name: "General", section: "general" },
    { icon: <IoPeopleOutline />, name: "Members", section: "members" },
    { icon: <IoListOutline />, name: "Features", section: "features" },
    { icon: <IoGitBranchOutline />, name: "States", section: "states" },
    { icon: <MdLabelImportantOutline />, name: "Labels", section: "labels" },
  ];

  const navItems = isSettings ? settingsNav : baseNav;

  return (
    <div
      className={`relative h-full flex flex-col overflow-visible ${
        collapsed ? "items-center" : ""
      } transition-all duration-200`}
    >
      {isSettings && (
        <Link
          to="/project-management/project"
          className={`flex items-center py-4 pl-2  text-base font-semibold ${
            collapsed ? "justify-center" : ""
          }`}
          title="Go Back Home"
        >
          <IoHomeOutline size={20} />
          {!collapsed && (
            <span className="font-semibold text-lg pl-2">
              Project Management
            </span>
          )}
        </Link>
      )}

      <Separator />
      <button
        onClick={onToggleCollapse}
        className="absolute top-4 -right-4  p-1 bg-white border rounded-full shadow hover:bg-gray-100"
      >
        {collapsed ? (
          <IoChevronForwardOutline size={20} />
        ) : (
          <IoChevronBackOutline size={20} />
        )}
      </button>
      <div
        className={`flex flex-col space-y-2 ${
          collapsed ? "pl-2 py-4 items-center" : "p-4"
        }`}
      >
        {/* {!collapsed && (
          <>
            <p className="text-base font-semibold">Project Management</p>
            <Separator />
          </>
        )} */}

        {/* {collapsed ? (
          <>
            <p className="pt-1 text-base font-semibold">
              <a href={`/project-management/`}>
                <IoHomeOutline />
              </a>
              PM
            </p>
            <Separator />
          </>
        ) : (
          <>
            <p className="pt-1 text-base font-semibold">
              <a href={`/project-management/`}>
                <IoHomeOutline />
              </a>
              Project Management
            </p>
            <Separator />
          </>
        )} */}

        {navItems.map((item) => {
          const to = isSettings
            ? `/project-management/${projectId}/settings/${item.section}`
            : item.to;
          const active = pathname === to;

          return (
            <Link to={to} key={item.name} className="w-full">
              <button
                className={`flex items-center w-full transition-colors duration-150 ${
                  collapsed ? "justify-center px-0" : "justify-start px-3"
                } py-2 rounded-md ${
                  active
                    ? "bg-[#E11D48] px-2 text-white font-semibold"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
              >
                {item.icon}
                {!collapsed && <span className="ml-2">{item.name}</span>}
              </button>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
