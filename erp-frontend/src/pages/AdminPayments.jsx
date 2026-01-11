import { useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashBoardLayout";
import "../css/Payments.css";

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async () => {
    const { data, error } = await supabase
      .from("payments")
      .select(`
        id,
        amount,
        payment_mode,
        reference_no,
        status,
        created_at,
        orders (
          id,
          order_number,
          outstanding_amount,
          profiles:created_by_uuid (
            name,
            company_name
          )
        )
      `)
      .order("created_at", { ascending: false });

    if (!error) setPayments(data || []);
  };

  const verifyPayment = async (p) => {
    await supabase
      .from("payments")
      .update({
        status: "verified",
        verified_at: new Date(),
      })
      .eq("id", p.id);

    await supabase
      .from("orders")
      .update({
        outstanding_amount:
          p.orders.outstanding_amount - p.amount,
      })
      .eq("id", p.orders.id);

    loadPayments();
  };

  return (
    <DashboardLayout title="Payments" role="admin">
      <div className="payments-page">
        <h2 className="page-title">Payment Verifications</h2>

        {/* ---------- DESKTOP TABLE ---------- */}
        <div className="desktop-only">
          <table className="payments-table">
            <thead>
              <tr>
                <th>Order No</th>
                <th>Retailer</th>
                <th>Amount</th>
                <th>Mode</th>
                <th>Reference</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td>
                    <button
                      className="link"
                      onClick={() =>
                        navigate(`/admin/orders/${p.orders.id}`)
                      }
                    >
                      {p.orders.order_number}
                    </button>
                  </td>

                  <td>
                    {p.orders.profiles?.company_name ||
                      p.orders.profiles?.name ||
                      "-"}
                  </td>

                  <td>₹{p.amount}</td>
                  <td>{p.payment_mode}</td>
                  <td>{p.reference_no || "-"}</td>

                  <td>
                    <span
                      className={`payment-status ${p.status}`}
                    >
                      {p.status}
                    </span>
                  </td>

                  <td>
                    {p.status === "pending" ? (
                      <button
                        className="approve"
                        onClick={() => verifyPayment(p)}
                      >
                        Verify
                      </button>
                    ) : (
                      <span className="verified">Verified</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* ---------- MOBILE CARDS ---------- */}
        <div className="mobile-only">
          {payments.map((p) => (
            <div key={p.id} className="payment-card">
              <div className="payment-header">
                <strong
                  className="link"
                  onClick={() =>
                    navigate(`/admin/orders/${p.orders.id}`)
                  }
                >
                  {p.orders.order_number}
                </strong>

                <span
                  className={`payment-status ${p.status}`}
                >
                  {p.status}
                </span>
              </div>

              <div className="payment-info">
                <div>
                  <strong>Retailer:</strong>{" "}
                  {p.orders.profiles?.company_name ||
                    p.orders.profiles?.name ||
                    "-"}
                </div>
                <div>
                  <strong>Amount:</strong> ₹{p.amount}
                </div>
                <div>
                  <strong>Mode:</strong> {p.payment_mode}
                </div>
                <div>
                  <strong>Reference:</strong>{" "}
                  {p.reference_no || "-"}
                </div>
              </div>

              {p.status === "pending" && (
                <button
                  className="approve full"
                  onClick={() => verifyPayment(p)}
                >
                  Verify Payment
                </button>
              )}
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
