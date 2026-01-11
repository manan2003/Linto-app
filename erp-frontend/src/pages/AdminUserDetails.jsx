import { useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";
import { useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "../layouts/DashBoardLayout";
import "../css/AdminUserDetails.css";

export default function AdminUserDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [retailer, setRetailer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    const loadUser = async () => {
      setLoading(true);

      /* ---------------- PROFILE ---------------- */
      const { data: profile, error } = await supabase
        .from("profiles")
        .select(`
          id,
          name,
          email,
          phone,
          role,
          approved,
          created_at
        `)
        .eq("id", id)
        .single();

      if (error || !profile) {
        console.error(error);
        setLoading(false);
        return;
      }

      setUser(profile);

      /* ---------------- RETAILER (ONLY IF ROLE) ---------------- */
      if (profile.role === "retailer") {
        const { data: retailerData, error: retailerError } =
          await supabase
            .from("retailers")
            .select(`
              shop_name,
              owner_name,
              address,
              outstanding_amount,
              created_at
            `)
            .eq("user_uuid", id)
            .single();

        if (!retailerError) {
          setRetailer(retailerData);
        }
      }

      setLoading(false);
    };

    loadUser();
  }, [id]);

  const updateUser = async (updates) => {
    const { error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", id);

    if (!error) {
      setUser((prev) => ({ ...prev, ...updates }));
    }
  };

  /* ---------------- LOADING / ERROR ---------------- */

  if (loading) {
    return (
      <DashboardLayout title="User Details" role="admin">
        <p className="loading-text">Loading user...</p>
      </DashboardLayout>
    );
  }

  if (!user) {
    return (
      <DashboardLayout title="User Details" role="admin">
        <p className="loading-text">User not found</p>
      </DashboardLayout>
    );
  }

  /* ---------------- UI ---------------- */

  return (
    <DashboardLayout title="User Details" role="admin">
      <div className="user-details-container">

        {/* ---------- HEADER ---------- */}
        <div className="user-header">
          <div>
            <h2>{user.name || "Unnamed User"}</h2>
            <p>{user.email}</p>
          </div>

          <span
            className={`user-status ${
              user.approved ? "approved" : "pending"
            }`}
          >
            {user.approved ? "Approved" : "Pending"}
          </span>
        </div>

        {/* ---------- BASIC INFO ---------- */}
        <div className="details-grid">
          <div className="detail-card">
            <label>Role</label>
            <p>{user.role}</p>
          </div>

          <div className="detail-card">
            <label>Phone</label>
            <p>{user.phone || "-"}</p>
          </div>

          <div className="detail-card">
            <label>Joined</label>
            <p>
              {new Date(user.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>

        {/* ---------- RETAILER DETAILS ---------- */}
        {user.role === "retailer" && retailer && (
          <div className="retailer-card">
            <h3>Retailer Details</h3>

            <div className="details-grid">
              <div className="detail-card">
                <label>Shop Name</label>
                <p>{retailer.shop_name}</p>
              </div>

              <div className="detail-card">
                <label>Owner</label>
                <p>{retailer.owner_name || "-"}</p>
              </div>

              <div className="detail-card">
                <label>Outstanding</label>
                <p>₹{retailer.outstanding_amount}</p>
              </div>

              <div className="detail-card">
                <label>Member Since</label>
                <p>
                  {new Date(
                    retailer.created_at
                  ).toLocaleDateString()}
                </p>
              </div>

              <div className="detail-card full">
                <label>Address</label>
                <p>{retailer.address || "-"}</p>
              </div>
            </div>
          </div>
        )}

        {/* ---------- ACTIONS ---------- */}
        <div className="actions-card">
          <h3>Admin Actions</h3>

          {!user.approved && (
            <button
              className="approve"
              onClick={() => updateUser({ approved: true })}
            >
              Approve User
            </button>
          )}

          {user.approved && (
            <button
              className="reject"
              onClick={() => updateUser({ approved: false })}
            >
              Revoke Approval
            </button>
          )}

          <button
            className="back"
            onClick={() => navigate("/admin/users")}
          >
            Back to Users
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
