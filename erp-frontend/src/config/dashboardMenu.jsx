import DashboardIcon from "@mui/icons-material/Dashboard";
import ReceiptIcon from "@mui/icons-material/Receipt";
import PaymentsIcon from "@mui/icons-material/Payments";
import PersonIcon from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";
import InventoryIcon from "@mui/icons-material/Inventory";
import BarChartIcon from "@mui/icons-material/BarChart";
import { supabase } from "./supabaseClient";

/**
 * NOTE:
 * - This file MUST stay stateless
 * - We pass `navigate` from DashboardLayout
 */

export const DASHBOARD_MENU = {
  retailer: [
    {
      label: "Dashboard",
      path: "/dashboard/retailer",
      icon: <DashboardIcon />,
    },
    {
      label: "Orders",
      path: "/retailer/orders",
      icon: <ReceiptIcon />,
    },
    {
      label: "Payments",
      path: "/retailer/payments",
      icon: <PaymentsIcon />,
    },
    {
      label: "Profile",
      path: "/retailer/profile",
      icon: <PersonIcon />,
    },
    {
      label: "Logout",
      icon: <LogoutIcon />,
      onClick: async (navigate) => {
        await supabase.auth.signOut();
        navigate("/login", { replace: true });
      },
    },
  ],

  salesman: [
    {
      label: "Dashboard",
      path: "/dashboard/salesman",
      icon: <DashboardIcon />,
    },
    {
      label: "Orders",
      path: "/salesman/orders",
      icon: <ReceiptIcon />,
    },
    {
      label: "Profile",
      path: "/salesman/profile",
      icon: <PersonIcon />,
    },
    {
      label: "Logout",
      icon: <LogoutIcon />,
      onClick: async (navigate) => {
        await supabase.auth.signOut();
        navigate("/login", { replace: true });
      },
    },
  ],

    admin: [
    {
      label: "Dashboard",
      path: "/dashboard/admin",
      icon: <DashboardIcon />,
    },
    {
      label: "Users",
      path: "/admin/users",
      icon: <PersonIcon />,
    },
    {
      label: "Orders",
      path: "/admin/orders",
      icon: <ReceiptIcon />,
    },
    {
      label: "Products",
      path: "/admin/products",
      icon: <InventoryIcon />,
    },
    {
      label: "Payments",
      path: "/admin/payments",
      icon: <PaymentsIcon />,
    },
    {
      label: "Reports",
      path: "/admin/reports",
      icon: <BarChartIcon />,
    },
    {
      label: "Logout",
      icon: <LogoutIcon />,
      onClick: async (navigate) => {
        await supabase.auth.signOut();
        navigate("/login", { replace: true });
      },
    },
  ],
};

