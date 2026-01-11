import { useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";
import { useNavigate } from "react-router-dom";

import DashboardLayout from "../layouts/DashBoardLayout";
import "../css/Profile.css";

export default function RetailerProfile() {
  const navigate = useNavigate();

  const [retailer, setRetailer] = useState(null);
  const [stats, setStats] = useState({
    totalOrders: 0,
    pending: 0,
    completed: 0,
    totalValue: 0,
    lastOrderDate: null,
  });

  useEffect(() => {
    const loadProfile = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        navigate("/login", { replace: true });
        return;
      }

      const userId = session.user.id;

      /* ---------- Retailer ---------- */
      const { data: retailerData, error } = await supabase
        .from("retailers")
        .select("*")
        .eq("user_uuid", userId)
        .single();

      if (error) {
        console.error(error);
        return;
      }

      setRetailer(retailerData);

      /* ---------- Orders ---------- */
      const { data: orders } = await supabase
        .from("orders")
        .select("status, total_amount, created_at")
        .eq("created_by_uuid", userId)
        .order("created_at", { ascending: false });

      if (!orders) return;

      setStats({
        totalOrders: orders.length,
        pending: orders.filter((o) => o.status === "pending").length,
        completed: orders.filter((o) => o.status === "billed").length,
        totalValue: orders.reduce(
          (sum, o) => sum + (o.total_amount || 0),
          0
        ),
        lastOrderDate: orders[0]?.created_at || null,
      });
    };

    loadProfile();
  }, [navigate]);

  if (!retailer) return null;

  const financialStatus =
    retailer.outstanding_amount > 0 ? "attention" : "good";

  return (
    <DashboardLayout title="Retailer Profile" role="retailer">
      <div className="profile-view-container">
        {/* ---------- HEADER ---------- */}
        <div className="profile-header">
          <h2>{retailer.shop_name}</h2>
          <span className={`status-badge ${financialStatus}`}>
            {financialStatus === "good"
              ? "Financially Clear"
              : "Outstanding Balance"}
          </span>
        </div>

        {/* ---------- SNAPSHOT ---------- */}
        <div className="profile-stats">
          <div className="stat-card">
            <span>Total Orders</span>
            <strong>{stats.totalOrders}</strong>
          </div>

          <div className="stat-card">
            <span>Pending</span>
            <strong>{stats.pending}</strong>
          </div>

          <div className="stat-card">
            <span>Completed</span>
            <strong>{stats.completed}</strong>
          </div>

          <div className="stat-card highlight">
            <span>Total Order Value</span>
            <strong>₹{stats.totalValue}</strong>
          </div>

          <div className="stat-card danger">
            <span>Outstanding</span>
            <strong>₹{retailer.outstanding_amount}</strong>
          </div>
        </div>

        {/* ---------- DETAILS ---------- */}
        <div className="profile-card">
          <h3>Business Details</h3>

          <div className="info-grid">
            <div>
              <label>Owner Name</label>
              <p>{retailer.owner_name || "-"}</p>
            </div>

            <div>
              <label>Phone</label>
              <p>{retailer.phone || "-"}</p>
            </div>

            <div className="full">
              <label>Address</label>
              <p>{retailer.address || "-"}</p>
            </div>

            <div>
              <label>Member Since</label>
              <p>
                {new Date(
                  retailer.created_at
                ).toLocaleDateString()}
              </p>
            </div>

            <div>
              <label>Last Order</label>
              <p>
                {stats.lastOrderDate
                  ? new Date(
                      stats.lastOrderDate
                    ).toLocaleDateString()
                  : "No orders yet"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
