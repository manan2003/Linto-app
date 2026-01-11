import { useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";
import { useNavigate, useSearchParams } from "react-router-dom";
import DashboardLayout from "../layouts/DashBoardLayout";
import "../css/AdminOrders.css";

export default function AdminOrders() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const statusFilter = searchParams.get("status");

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // cancel modal states
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelOrderId, setCancelOrderId] = useState(null);
  const [holdReason, setHoldReason] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadOrders = async () => {
      setLoading(true);

      let query = supabase
        .from("orders")
        .select(`
          id,
          order_number,
          status,
          total_amount,
          created_at,
          hold_reason,
          profiles:created_by_uuid (
            name,
            company_name
          )
        `)
        .order("created_at", { ascending: false });

      if (statusFilter) {
        query = query.eq("status", statusFilter);
      }

      const { data, error } = await query;
      if (!error) setOrders(data || []);
      setLoading(false);
    };

    loadOrders();
  }, [statusFilter]);

  const updateStatus = async (orderId, status) => {
    const { error } = await supabase
      .from("orders")
      .update({ status })
      .eq("id", orderId);

    if (!error) {
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, status } : o
        )
      );
    }
  };

  const confirmCancel = async () => {
    if (!holdReason.trim()) {
      alert("Cancel reason is required");
      return;
    }

    setSubmitting(true);

    const { error } = await supabase
      .from("orders")
      .update({
        status: "cancelled",
        hold_reason: holdReason,
      })
      .eq("id", cancelOrderId);

    setSubmitting(false);

    if (error) {
      alert(error.message);
      return;
    }

    setOrders((prev) =>
      prev.map((o) =>
        o.id === cancelOrderId
          ? { ...o, status: "cancelled", hold_reason: holdReason }
          : o
      )
    );

    setShowCancelModal(false);
  };

  return (
    <DashboardLayout title="Orders" role="admin">
      <div className="orders-page">
        <h2 className="page-title">Orders</h2>

        {/* FILTERS */}
        <div className="filter-row">
          {["pending", "approved", "cancelled"].map((s) => (
            <div
              key={s}
              className={`filter-card ${
                statusFilter === s ? "active" : ""
              }`}
              onClick={() =>
                navigate(`/admin/orders?status=${s}`)
              }
            >
              {s.toUpperCase()}
            </div>
          ))}
        </div>

        {loading ? (
          <p>Loading orders...</p>
        ) : orders.length === 0 ? (
          <p>No orders found</p>
        ) : (
          <>
            {/* DESKTOP */}
            <div className="table-wrapper desktop-only">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order No</th>
                    <th>Retailer</th>
                    <th>Company</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td>{o.order_number}</td>
                      <td>{o.profiles?.name || "-"}</td>
                      <td>{o.profiles?.company_name || "-"}</td>
                      <td>₹{o.total_amount}</td>
                      <td>
                        <span className={`status ${o.status}`}>
                          {o.status}
                        </span>
                      </td>
                      <td>
                        {new Date(o.created_at).toLocaleDateString()}
                      </td>
                      <td className="actions">
                        <button
                          onClick={() =>
                            navigate(`/admin/orders/${o.id}`)
                          }
                        >
                          View
                        </button>

                        {o.status === "pending" && (
                          <>
                            <button
                              className="approve"
                              onClick={() =>
                                updateStatus(o.id, "approved")
                              }
                            >
                              Approve
                            </button>
                            <button
                              className="cancel"
                              onClick={() => {
                                setCancelOrderId(o.id);
                                setHoldReason("");
                                setShowCancelModal(true);
                              }}
                            >
                              Cancel
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* MOBILE */}
            <div className="mobile-only">
              {orders.map((o) => (
                <div key={o.id} className="order-card">
                  <div className="order-header">
                    <span className="order-no">
                      {o.order_number}
                    </span>
                    <span className={`status ${o.status}`}>
                      {o.status}
                    </span>
                  </div>

                  <div className="order-info">
                    <div><strong>Retailer:</strong> {o.profiles?.name || "-"}</div>
                    <div><strong>Company:</strong> {o.profiles?.company_name || "-"}</div>
                    <div><strong>Total:</strong> ₹{o.total_amount}</div>
                    <div><strong>Date:</strong> {new Date(o.created_at).toLocaleDateString()}</div>
                  </div>

                  <div className="order-actions">
                    <button
                      onClick={() =>
                        navigate(`/admin/orders/${o.id}`)
                      }
                    >
                      View
                    </button>

                    {o.status === "pending" && (
                      <>
                        <button
                          className="approve"
                          onClick={() =>
                            updateStatus(o.id, "approved")
                          }
                        >
                          Approve
                        </button>
                        <button
                          className="cancel"
                          onClick={() => {
                            setCancelOrderId(o.id);
                            setHoldReason("");
                            setShowCancelModal(true);
                            console.log("clicked");
                          }}
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
         
        {/* CANCEL MODAL */}
        {showCancelModal && (
          <div className="modal-overlay">
            <div className="modal">
              <h3>Cancel Order</h3>

              <textarea
                rows={4}
                placeholder="Enter cancel reason (required)"
                value={holdReason}
                onChange={(e) => setHoldReason(e.target.value)}
              />

              <div className="modal-actions">
                <button
                  className="secondary"
                  onClick={() => setShowCancelModal(false)}
                  disabled={submitting}
                >
                  Close
                </button>

                <button
                  className="cancel"
                  onClick={confirmCancel}
                  disabled={submitting}
                >
                  {submitting ? "Cancelling..." : "Confirm Cancel"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
