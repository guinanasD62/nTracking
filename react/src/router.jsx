import { Navigate, Outlet, createBrowserRouter } from "react-router-dom";

import DefaultLayout from "./components/DefaultLayout";
import GuestLayout from "./components/GuestLayout";
import Login from "./views/Login";
import NotFound from "./views/NotFound";
import Signup from "./views/Signup";
import Dashboard from "./Dashboard.jsx";
import Employees from "./Employees.jsx";
import ActivityTracking from "./ActivityTracking";
import Attendance from "./Attendance";
import TransactionApproval from "./TransactionApproval";
import Report from "./Report";
import Categorization from "./Categorization";
import Utilization from "./Utilization";
//import { DashboardBlock } from "./DashboardBlock";
import Teams from "./Teams";
import Analytics from "./Analytics";
import UserDashboard from "./UserDashboard";
import UserLogin from "./views/UserLogin";
import RouteGuard from "./RouteGuard";
import LayoutSwitch from "./LayoutSwitch";
import UserManagement from "./UserManagement";
import ActivityTrackingDev from "./ActivityTrackingDev";
import ActivityTrackingSeparator from "./TrackSeparator";
import UtilizationMonthly from "./utilizationmonthly";
import { ScreenShotPage } from "./components/layout/screen_shot";
import ProjectManagement from "./ProjectManagement";
import ProjectSettingsLayout from "./components/ProjectMngtSettingsLayout";
import MemberTable from "./components/extra/project-management/settings/members/member-table";
import ProjectFeature from "./components/extra/project-management/settings/features/feature";
import GeneralSettings from "./components/extra/project-management/settings/general/general-settings";
import BlockLayout from "./components/BlockLayout";
import { Sidebar } from "./components/extra/sidebar";
import Labels from "./components/extra/project-management/settings/labels/labels";
import StatesBoard from "./components/extra/project-management/settings/states/state-board";
import Main from "./components/extra/project-management/home";
import Archived from "./components/extra/project-management/archives/archived";
import YourWork from "./components/extra/project-management/your-work/your-work";
import Views from "./components/extra/project-management/views/views";
import Projects from "./components/extra/project-management/projects/projects";
import Inbox from "./components/extra/project-management/inbox/inbox";
import PmAnalytics from "./components/extra/project-management/analytics/analytics";
import WorkItem from "./components/extra/project-management/issues/work-item";
import UserRaiseTicket from "./UserRaiseTicket";
// import MemberTable from "./components/extra/project-management/settings/members/member-table";
import TenantLogin from "./views/TenantLogin";
import TenantMain from "./components/extra/tenant-management/tenant_main";
import ForgotPassword from "./components/extra/forgot-password/forgot_password";
import ResetPasword from "./components/extra/reset-password/reset_password";

const router = createBrowserRouter([
  {
    path: "/",
    element: <LayoutSwitch />,
    children: [
      {
        path: "/",
        element: <Navigate to="/dashboard" />,
      },
      {
        path: "/dashboard",
        element: (
          <RouteGuard allowedRoles={["ADMIN", "C-LEVEL", "BU"]}>
            <Dashboard />
          </RouteGuard>
        ),
        // element: <Dashboard />,
        // element: <DashboardBlock />
      },
      {
        path: "/employees",

        element: (
          <RouteGuard allowedRoles={["ADMIN", "BU", "C-LEVEL"]}>
            <Employees />
          </RouteGuard>
        ),
      },
      {
        path: "/activity-tracking/:empId",

        element: (
          <RouteGuard allowedRoles={["ADMIN", "C-LEVEL"]}>
            <ActivityTracking />
          </RouteGuard>
        ),
      },
      {
        path: "/activity-tracking",
        element: (
          <RouteGuard allowedRoles={["ADMIN", "C-LEVEL"]}>
            <ActivityTracking />
          </RouteGuard>
        ),
      },

      {
        path: "/activity-trackingdev/:empId",

        element: (
          <RouteGuard allowedRoles={["ADMIN", "C-LEVEL"]}>
            <ActivityTrackingDev />
          </RouteGuard>
        ),
      },
      {
        path: "/activity-trackingdev",
        element: (
          <RouteGuard allowedRoles={["ADMIN", "C-LEVEL"]}>
            <ActivityTrackingDev />
          </RouteGuard>
        ),
      },
      {
        path: "/screen-shot",
        element: (
          <RouteGuard allowedRoles={["ADMIN", "C-LEVEL"]}>
            <ScreenShotPage />
          </RouteGuard>
        ),
      },
      {
        path: "/activity-tracking/dev",

        element: (
          <RouteGuard allowedRoles={["ADMIN", "C-LEVEL"]}>
            <ActivityTrackingSeparator />
          </RouteGuard>
        ),
      },
      {
        path: "/teams",
        element: (
          <RouteGuard allowedRoles={["ADMIN", "C-LEVEL"]}>
            <Teams />
          </RouteGuard>
        ),
      },
      {
        path: "/attendance",
        element: (
          <RouteGuard allowedRoles={["ADMIN", "C-LEVEL"]}>
            <Attendance />
          </RouteGuard>
        ),
      },
      {
        path: "/transaction-approval",
        element: (
          <RouteGuard allowedRoles={["ADMIN", "C-LEVEL"]}>
            <TransactionApproval />
          </RouteGuard>
        ),
      },
      {
        path: "/categorization",
        element: (
          <RouteGuard allowedRoles={["ADMIN", "C-LEVEL"]}>
            <Categorization />
          </RouteGuard>
        ),
      },
      {
        path: "/utilization",
        element: (
          <RouteGuard allowedRoles={["ADMIN", "C-LEVEL"]}>
            <Utilization />
          </RouteGuard>
        ),
      },
      {
        path: "/monthlyutilization",
        element: (
          <RouteGuard allowedRoles={["ADMIN"]}>
            <UtilizationMonthly />
          </RouteGuard>
        ),
      },
      {
        path: "/reports",
        element: (
          <RouteGuard allowedRoles={["ADMIN", "C-LEVEL"]}>
            <Report />
          </RouteGuard>
        ),
      },
      {
        path: "/analytics",
        element: (
          <RouteGuard allowedRoles={["ADMIN", "BU", "C-LEVEL"]}>
            <Analytics />
          </RouteGuard>
        ),
      },
      {
        path: "/user-management",
        element: (
          <RouteGuard allowedRoles={["ADMIN", "C-LEVEL"]}>
            <UserManagement />
          </RouteGuard>
        ),
      },
      {
        path: "/project-management",
        element: (
          <RouteGuard allowedRoles={["ADMIN", "C-LEVEL"]}>
            {/* <ProjectManagement /> */}
            {/* <BlockLayout> */}
            <Outlet />
            {/* </BlockLayout> */}
          </RouteGuard>
        ),
        children: [
          { path: "", element: <Navigate to="home" /> },
          {
            path: "home",
            element: <Main />,
          },
          {
            path: "inbox",
            element: <Inbox />,
          },
          {
            path: "project",
            element: <Projects />,
          },
          {
            path: "view",
            element: <Views />,
          },
          {
            path: "pm-analytics",
            element: <PmAnalytics />,
          },
          {
            path: "work",
            element: <YourWork />,
          },
          {
            path: "archives",
            element: <Archived />,
          },
        ],
      },
      {
        path: "/project-management/:projectId",
        element: (
          <RouteGuard allowedRoles={["ADMIN", "C-LEVEL"]}>
            <WorkItem />
          </RouteGuard>
        ),
      },
      {
        path: "/project-management/:projectId/settings",
        element: (
          <RouteGuard allowedRoles={["ADMIN", "C-LEVEL"]}>
            <ProjectSettingsLayout />
          </RouteGuard>
        ),
        children: [
          {
            path: "general",
            element: <GeneralSettings />,
          },
          {
            path: "members",
            element: <MemberTable />,
          },
          {
            path: "features",
            element: <ProjectFeature />,
          },
          {
            path: "states",
            element: <StatesBoard />,
          },
          {
            path: "labels",
            element: <Labels />,
          },
        ],
      },
      {
        path: "/userdashboard",
        // element: <UserDashboard />,
        element: (
          <RouteGuard allowedRoles={["USER"]}>
            <UserDashboard />
          </RouteGuard>
        ),
      },
      {
        path: "/user-raise-ticket",
        element: (
          <RouteGuard allowedRoles={["USER"]}>
            <UserRaiseTicket />
          </RouteGuard>
        ),
      },
      {
        path: "/landingpage",
        element: (
          <RouteGuard allowedRoles={["ADMIN"]}>
            <TenantLogin />
          </RouteGuard>
        ),
      },
      {
        path: "/tenant-management",
        element: (
          <RouteGuard allowedRoles={["SUPERADMIN"]}>
            <TenantMain />
          </RouteGuard>
        ),
      },
    ],
  },
  {
    path: "/",
    element: <GuestLayout />,
    children: [
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/signup",
        element: <Signup />,
      },
      {
        path: "/userlogin",
        element: <UserLogin />,
      },
      {
        path: "/forgot-password",
        element: <ForgotPassword />,
      },
      {
        path: "/reset-password",
        element: <ResetPasword />,
      },
      // {
      //   path: "/landingpage",
      //   element: <TenantLogin />,
      // },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

export default router;
