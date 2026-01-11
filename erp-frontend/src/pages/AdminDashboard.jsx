import { useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashBoardLayout";
import "../css/Dashboard.css";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    outstanding: 0,
    retailers: 0,
    pendingUsers: 0,
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      setLoading(true);

      const [
        totalOrders,
        pendingOrders,
        revenue,
        outstanding,
        retailers,
        pendingUsers,
        recentPending,
      ] = await Promise.all([
        supabase.from("orders").select("*", { count: "exact", head: true }),

        supabase
          .from("orders")
          .select("*", { count: "exact", head: true })
          .eq("status", "pending"),

        supabase.from("orders").select("total_amount"),
        supabase.from("orders").select("outstanding_amount"),

        supabase
          .from("profiles")
          .select("*", { count: "exact", head: true })
          .eq("role", "retailer")
          .eq("approved", true),

        supabase
          .from("profiles")
          .select("*", { count: "exact", head: true })
          .eq("approved", false),

        supabase
          .from("orders")
          .select("id, order_number, total_amount, status")
          .eq("status", "pending")
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      const sum = (rows, key) =>
        rows?.data?.reduce((a, b) => a + (b[key] || 0), 0) || 0;

      setStats({
        totalOrders: totalOrders.count || 0,
        pendingOrders: pendingOrders.count || 0,
        totalRevenue: sum(revenue, "total_amount"),
        outstanding: sum(outstanding, "outstanding_amount"),
        retailers: retailers.count || 0,
        pendingUsers: pendingUsers.count || 0,
      });

      setRecentOrders(recentPending.data || []);
      setLoading(false);
    };

    loadDashboard();
  }, []);

  return (
    <DashboardLayout title="Admin Dashboard"
    role="admin">
      <div className="admin-dashboard">
        {/* KPI CARDS */}
        <div className="kpi-grid">
          <div
            className="kpi-card clickable"
            onClick={() => navigate("/admin/orders")}
          >
            <span>Total Orders</span>
            <h2>{stats.totalOrders}</h2>
          </div>

          <div
            className="kpi-card highlight clickable"
            onClick={() => navigate("/admin/orders?status=pending")}
          >
            <span>Pending Orders</span>
            <h2>{stats.pendingOrders}</h2>
          </div>

          <div className="kpi-card">
            <span>Total Revenue</span>
            <h2>₹{stats.totalRevenue.toLocaleString()}</h2>
          </div>

          <div className="kpi-card danger">
            <span>Outstanding Amount</span>
            <h2>₹{stats.outstanding.toLocaleString()}</h2>
          </div>

          <div
            className="kpi-card clickable"
            onClick={() => navigate("/admin/users?role=retailer")}
          >
            <span>Active Retailers</span>
            <h2>{stats.retailers}</h2>
          </div>

          <div
            className="kpi-card clickable"
            onClick={() => navigate("/admin/users?filter=pending")}
          >
            <span>Pending User Approvals</span>
            <h2>{stats.pendingUsers}</h2>
          </div>
        </div>

        {/* RECENT ORDERS */}
        <div className="section">
          <h3>Recent Pending Orders</h3>

          <div className="admin-recent-orders">
            <div className="admin-recent-header">
              <span>Order No</span>
              <span>Amount</span>
              <span>Status</span>
              <span>Action</span>
            </div>

            {recentOrders.map((o) => (
              <div key={o.id} className="admin-recent-row">
                <span className="order-id">{o.order_number}</span>
                <span>₹{o.total_amount}</span>
                <span className="status pending">{o.status}</span>
                <button onClick={() => navigate(`/admin/orders/${o.id}`)}>
                  View
                </button>
              </div>
            ))}
          </div>

        </div>
      </div>
    </DashboardLayout>
  );
}
