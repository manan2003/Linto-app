import { useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";
import { useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "../layouts/DashBoardLayout";
import "../css/AdminOrderDetails.css";

export default function AdminOrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrder = async () => {
      setLoading(true);

      const { data: orderData, error } = await supabase
        .from("orders")
        .select(`
          id,
          order_number,
          status,
          total_amount,
          outstanding_amount,
          created_at,
          hold_reason,
          profiles:created_by_uuid (
            name,
            company_name,
            phone
          )
        `)
        .eq("id", id)
        .single();

      if (error) {
        setLoading(false);
        return;
      }

      const { data: itemsData } = await supabase
        .from("order_items")
        .select(`
          id,
          ordered_qty,
          unit_price,
          products (
            product_name,
            unit
          )
        `)
        .eq("order_id", id);

      setOrder(orderData);
      setItems(itemsData || []);
      setLoading(false);
    };

    loadOrder();
  }, [id]);

  if (loading) {
    return (
      <DashboardLayout title="Order Details">
        <p className="loading-text">Loading order...</p>
      </DashboardLayout>
    );
  }

  if (!order) {
    return (
      <DashboardLayout title="Order Details">
        <p className="loading-text">Order not found</p>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Order Details"
    role ="admin">
      <div className="order-details-container">

        {/* HEADER */}
        <div className="order-header">
          <div>
            <h2>{order.order_number}</h2>
            <p>
              Created on{" "}
              {new Date(order.created_at).toLocaleDateString()}
            </p>
          </div>

          <span className={`status ${order.status}`}>
            {order.status}
          </span>
        </div>
        <p>
          {order.hold_reason && (
            <><strong>Hold Reason:</strong> {order.hold_reason}
            </>
          )}
        </p>
        {/* SUMMARY */}
        <div className="summary-grid">
          <div className="summary-card">
            <label>Retailer</label>
            <p>{order.profiles?.name || "-"}</p>
          </div>

          <div className="summary-card">
            <label>Company</label>
            <p>{order.profiles?.company_name || "-"}</p>
          </div>

          <div className="summary-card">
            <label>Phone</label>
            <p>{order.profiles?.phone || "-"}</p>
          </div>

          <div className="summary-card">
            <label>Total Amount</label>
            <p>₹{order.total_amount}</p>
          </div>

          <div className="summary-card">
            <label>Outstanding</label>
            <p>₹{order.outstanding_amount}</p>
          </div>
        </div>

        {/* ITEMS */}
        <div className="section-card">
          <h3>Order Items</h3>

          <div className="table-wrapper">
            <table className="items-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Unit</th>
                  <th>Unit Price</th>
                  <th>Total</th>
                </tr>
              </thead>

              <tbody>
                {items.map((i) => (
                  <tr key={i.id}>
                    <td>{i.products?.product_name}</td>
                    <td>{i.ordered_qty}</td>
                    <td>{i.products?.unit}</td>
                    <td>₹{i.unit_price}</td>
                    <td>
                      ₹{i.unit_price * i.ordered_qty}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* AUDIT TIMELINE */}
        <div className="section-card">
          <h3>Status Timeline</h3>

          <div className="timeline">
            <div className="timeline-item completed">
              <span className="dot" />
              <div>
                <strong>Order Created</strong>
                <p>
                  {new Date(order.created_at).toLocaleString()}
                </p>
              </div>
            </div>

            {order.status !== "pending" && (
              <div className="timeline-item completed">
                <span className="dot" />
                <div>
                  <strong>Status Updated</strong>
                  <p>
                    Current status: {order.status}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ACTIONS */}
        <div className="actions-bar">
          <button onClick={() => navigate(-1)}>
            Back
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
