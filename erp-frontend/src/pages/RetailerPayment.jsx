import { useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashBoardLayout";
import "../css/RetailerPayment.css";

export default function RetailerPayment() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) return;

    const { data } = await supabase
      .from("orders")
      .select(`
        id,
        order_number,
        total_amount,
        outstanding_amount,
        status,
        created_at,
        payments (
          id,
          status
        )
      `)
      .eq("created_by_uuid", session.user.id)
      .order("created_at", { ascending: false });

    setOrders(data || []);
    setLoading(false);
  };

  const getPaymentState = (order) => {
    if (order.outstanding_amount <= 0) return "paid";

    const pendingPayment = order.payments?.find(
      (p) => p.status === "pending"
    );

    if (pendingPayment) return "pending";

    return "unpaid";
  };

  return (
    <DashboardLayout title="My Orders" role="retailer">
      <div className="retailer-orders-page">
        <h2 className="page-title">My Orders</h2>

        {loading ? (
          <p>Loading orders...</p>
        ) : orders.length === 0 ? (
          <p>No orders found</p>
        ) : (
          <>
            {/* DESKTOP TABLE */}
            <div className="desktop-only">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>Order No</th>
                    <th>Total</th>
                    <th>Outstanding</th>
                    <th>Order Status</th>
                    <th>Payment</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {orders.map((o) => {
                    const paymentState = getPaymentState(o);

                    return (
                      <tr key={o.id}>
                        <td>{o.order_number}</td>
                        <td>₹{o.total_amount}</td>
                        <td>₹{o.outstanding_amount}</td>
                        <td>{o.status}</td>
                        <td>
                          <span
                            className={`payment-status ${paymentState}`}
                          >
                            {paymentState === "paid"
                              ? "Paid"
                              : paymentState === "pending"
                              ? "Pending Verification"
                              : "Unpaid"}
                          </span>
                        </td>
                        <td>
                          {paymentState === "unpaid" && (
                            <button
                              onClick={() =>
                                navigate(
                                  `/retailer/payments/new/${o.id}`
                                )
                              }
                            >
                              Notify Payment
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* MOBILE CARDS */}
            <div className="mobile-only">
              {orders.map((o) => {
                const paymentState = getPaymentState(o);

                return (
                  <div key={o.id} className="order-card">
                    <div className="order-header">
                      <strong>{o.order_number}</strong>
                      <span
                        className={`payment-status ${paymentState}`}
                      >
                        {paymentState === "paid"
                          ? "Paid"
                          : paymentState === "pending"
                          ? "Pending"
                          : "Unpaid"}
                      </span>
                    </div>

                    <div className="order-info">
                      <div>Total: ₹{o.total_amount}</div>
                      <div>
                        Outstanding: ₹{o.outstanding_amount}
                      </div>
                      <div>Status: {o.status}</div>
                    </div>

                    {paymentState === "unpaid" && (
                      <button
                        onClick={() =>
                          navigate(
                            `/retailer/payments/new/${o.id}`
                          )
                        }
                      >
                        Notify Payment
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
