import { useState } from "react";
import { supabase } from "../config/supabaseClient";
import { useParams, useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashBoardLayout";
import "../css/Payments.css";

export default function RetailerNotifyPayment() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    amount: "",
    payment_mode: "",
    reference_no: "",
  });

  const submitPayment = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) return;

    await supabase.from("payments").insert({
      order_id: orderId,
      retailer_id: session.user.id,
      amount: form.amount,
      payment_mode: form.payment_mode,
      reference_no: form.reference_no,
    });

    navigate("/retailer/orders");
  };

  return (
    <DashboardLayout title="Notify Payment" role="retailer">
      <div className="payment-form">
        <h2>Notify Payment</h2>

        <input
          placeholder="Amount Paid"
          type="number"
          value={form.amount}
          onChange={(e) =>
            setForm({ ...form, amount: e.target.value })
          }
        />

        <select
          value={form.payment_mode}
          onChange={(e) =>
            setForm({
              ...form,
              payment_mode: e.target.value,
            })
          }
        >
          <option value="">Select Payment Mode</option>
          <option value="UPI">UPI</option>
          <option value="Cash">Cash</option>
          <option value="Bank">Bank Transfer</option>
          <option value="Cheque">Cheque</option>
        </select>

        <input
          placeholder="Reference / UTR (optional)"
          value={form.reference_no}
          onChange={(e) =>
            setForm({
              ...form,
              reference_no: e.target.value,
            })
          }
        />

        <button onClick={submitPayment}>
          Submit for Verification
        </button>
      </div>
    </DashboardLayout>
  );
}
