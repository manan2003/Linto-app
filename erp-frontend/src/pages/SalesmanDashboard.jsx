import { useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";
import DashboardLayout from "../layouts/DashBoardLayout";

import KPIcard from "../components/cards/KPIcard";
import MonthlyOrdersBarChart from "../components/charts/MonthlyOrdersBarChart";

import { Grid, Box, Typography } from "@mui/material";

export default function SalesmanDashboard() {
  const [staff, setStaff] = useState(null);
  const [kpis, setKpis] = useState({
    todaySales: 0,
    monthSales: 0,
    orders: 0,
    pending: 0,
  });
  const [monthly, setMonthly] = useState([]);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data: staffRow } = await supabase
      .from("staff")
      .select("id, role")
      .eq("primary_user_id", user.id)
      .single();

    if (!staffRow) return;
    setStaff(staffRow);

    const today = new Date().toISOString().split("T")[0];

    // Orders
    const { data: orders } = await supabase
      .from("orders")
      .select("total_amount, status, created_at")
      .eq("created_by_uuid", user.id);

    if (!orders) return;

    const todaySales = orders
      .filter(o => o.created_at.startsWith(today))
      .reduce((s, o) => s + o.total_amount, 0);

    const month = new Date().getMonth();
    const monthSales = orders
      .filter(o => new Date(o.created_at).getMonth() === month)
      .reduce((s, o) => s + o.total_amount, 0);

    const pending = orders.filter(o => o.status === "pending").length;

    setKpis({
      todaySales,
      monthSales,
      orders: orders.length,
      pending,
    });

    // Monthly chart
    const monthlyArr = Array(12).fill(0);
    orders.forEach(o => {
      const m = new Date(o.created_at).getMonth();
      monthlyArr[m] += o.total_amount;
    });

    setMonthly(monthlyArr);
    console.log(staff);
  };

  return (
    <DashboardLayout
      role="salesman"
      
      title="Salesman Dashboard"
      menuItems={[
        { label: "Dashboard", path: "/dashboard/salesman" },
        { label: "Orders", path: "/salesman/orders" },
        { label: "Customers", path: "/salesman/customers" },
      ]}
    >
      {/* KPI Cards */}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} md={3}>
          <KPIcard title="Today Sales" value={`₹${kpis.todaySales}`} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPIcard title="This Month" value={`₹${kpis.monthSales}`} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPIcard title="Orders" value={kpis.orders} />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPIcard title="Pending Orders" value={kpis.pending} />
        </Grid>
      </Grid>

      {/* Chart */}
      <Box sx={{ height: 360, mt: 4 }}>
        <Typography sx={{ mb: 2, fontWeight: 600 }}>
          Monthly Sales
        </Typography>
        <MonthlyOrdersBarChart monthly={monthly} />
      </Box>
    </DashboardLayout>
  );
}
