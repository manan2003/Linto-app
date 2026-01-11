import React, { useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";
import { useNavigate } from "react-router-dom";
import LogoutIcon from "@mui/icons-material/Logout";
import DashboardLayout from "../layouts/DashBoardLayout";

import KPIcard from "../components/cards/KPIcard";
import OrderPieChart from "../components/charts/OrderPieChart";
import MonthlyOrdersBarChart from "../components/charts/MonthlyOrdersBarChart";


import "../css/Dashboard.css";

export default function RetailerDashboard() {
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [stock, setStock] = useState([]);
  const [monthlyOrders, setMonthlyOrders] = useState([]);

  const [kpis, setKpis] = useState({
    monthOrders: 0,
    pending: 0,
    completed: 0,
    outstanding: 0,
  });
  

  
  useEffect(() => {
    

    const loadData = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session) return;

      const userId = session.user.id;

      /* ---------- Profile ---------- */
      const { data: profile, error: profileErr } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (profileErr) {
        console.error(profileErr);
        return;
      }

      setUser(profile);

      /* ---------- Orders ---------- */
      const { data: ordersData, error: ordersErr } = await supabase
        .from("orders")
        .select(`
          id,
          order_number,
          status,
          total_amount,
          outstanding_amount,
          created_at,
          order_items(count)
        `)
        .eq("created_by_uuid", userId)
        .order("created_at", { ascending: false });

      if (ordersErr) console.error(ordersErr);

      const formattedOrders =
        ordersData?.map((o) => ({
          ...o,
          items_count: o.order_items?.[0]?.count || 0,
        })) || [];

      setOrders(formattedOrders);

      const active = formattedOrders.find(
        (o) => o.status === "pending" || o.status === "approved"
      );
      setCurrentOrder(active || null);

      /* ---------- KPIs ---------- */
      const { count: pendingCount } = await supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("created_by_uuid", userId)
        .eq("status", "pending");

      const { count: completedCount } = await supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("created_by_uuid", userId)
        .eq("status", "billed");

      const { count: cancelledCount } = await supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("created_by_uuid", userId)
        .eq("status", "cancelled");

      const { count: inProgressCount } = await supabase
        .from("orders")
        .select("id", { count: "exact", head: true })
        .eq("created_by_uuid", userId)
        .eq("status", "approved");

      const { data: outstanding } = await supabase.rpc(
        "sum_outstanding_for_user",
        { user_uuid: userId }
      );


      const { error: retailerUpdateErr } = await supabase
          .from("retailers")
          .update({
            outstanding_amount: outstanding || 0,
          })
          .eq("user_uuid", userId);

        if (retailerUpdateErr) {
          console.error(retailerUpdateErr);
        }
        
      const now = new Date();
      const monthOrders = formattedOrders.filter((o) => {
        const d = new Date(o.created_at);
        return (
          d.getMonth() === now.getMonth() &&
          d.getFullYear() === now.getFullYear()
        );
      }).length;

      setKpis({
        monthOrders,
        pending: pendingCount || 0,
        completed: completedCount || 0,
        outstanding: outstanding || 0,
        cancelled: cancelledCount || 0,
        inProgress: inProgressCount || 0,
      });

      /* ---------- Top Ordered Items ---------- */
      const { data: topItems, error: topErr } = await supabase
        .from("order_items")
        .select(`
          ordered_qty,
          products (
            id,
            product_name
          ),
          orders!inner (
            created_by_uuid
          )
        `)
        .eq("orders.created_by_uuid", userId)
        .order("ordered_qty", { ascending: false })
        .limit(3);

      if (topErr) console.error(topErr);
      setStock(topItems || []);
    };

    const fetchMonthlyOrders = async () => {
      const { data, error } = await supabase.rpc(
        "get_monthly_orders_for_user"
      );

      if (error) {
        console.error(error);
        return;
      }

      const result = new Array(12).fill(0);
      data.forEach((row) => {
        result[row.month - 1] = row.orders;
      });

      setMonthlyOrders(result);
    };

    loadData();
    fetchMonthlyOrders();
  }, []);

  return (
    <DashboardLayout title="Retailer Dashboard" role="retailer" >
      <div className="dashboard-container">
        <h2 className="page-title">Welcome {user?.name}</h2>

        {/* ---------- KPIs ---------- */}
        <div className="kpi-row">
          <KPIcard title="Orders This Month" value={kpis.monthOrders} />
          <KPIcard title="Pending Orders" value={kpis.pending} />
          <KPIcard title="Completed Orders" value={kpis.completed} />
          <KPIcard title="Outstanding (₹)" value={kpis.outstanding} />
        </div>

        {/* ---------- Charts ---------- */}
        <div className="charts-row">
          <div className="chart-card">
            <h3>Order Status</h3>
            <OrderPieChart
              completed={kpis.completed}
              pending={kpis.pending}
              cancelled={kpis.cancelled}
              inProgress={kpis.inProgress}
            />
          </div>

          <div className="chart-card">
            <h3>Monthly Orders</h3>
            <MonthlyOrdersBarChart monthly={monthlyOrders} />
          </div>
        </div>

        {/* ---------- Current Order ---------- */}
        <div className="section-card">
          <h3>Current Active Order</h3>
          {currentOrder ? (
            <div className="current-order-box">
              <p><strong>Order:</strong> {currentOrder.order_number}</p>
              <p><strong>Total:</strong> ₹{currentOrder.total_amount}</p>
              <p><strong>Status:</strong> {currentOrder.status}</p>
              <p>
                <strong>Date:</strong>{" "}
                {new Date(currentOrder.created_at).toLocaleDateString()}
              </p>
            </div>
          ) : (
            <p>No active order</p>
          )}
        </div>

        {/* ---------- Recent Orders ---------- */}
        <div className="section-card">
          <h3>Recent Orders</h3>
          <div className="table-wrapper">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>{o.order_number}</td>
                    <td>{new Date(o.created_at).toLocaleDateString()}</td>
                    <td>{o.items_count}</td>
                    <td>₹{o.total_amount}</td>
                    <td>{o.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ---------- Top Ordered Items ---------- */}
        <div className="section-card">
          <div className="section-header">
            <h3>Top Ordered Items</h3>

            <button
              className="add-btn"
              onClick={() => navigate("/retailer/orders/new")}
            >
              + New Order
            </button>
          </div>

          <table className="stock-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Ordered Qty</th>
                <th></th>
              </tr>
            </thead>

            <tbody>
              {stock.length ? (
                stock.map((s, i) => (
                  <tr key={i}>
                    <td>{s.products?.product_name}</td>
                    <td>{s.ordered_qty}</td>
                    <td>
                      <button
                        className="add-btn"
                        onClick={() =>
                          navigate("/retailer/orders/new", {
                            state: {
                              prefillProductId: s.products.id,
                            },
                          })
                        }
                      >
                        New Order
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="3" style={{ textAlign: "center" }}>
                    No orders yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
