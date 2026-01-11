import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "../config/supabaseClient";
import DashboardLayout from "../layouts/DashBoardLayout";
import "../css/AddOrder.css";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faTrash,
  faSpinner,
  faRotateLeft,
} from "@fortawesome/free-solid-svg-icons";

export default function EditOrder() {
  const { orderId } = useParams(); // integer
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([]);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);

  /* ---------- Load Order, Items, Products ---------- */
  useEffect(() => {
    const loadData = async () => {
      const { data: prod } = await supabase
        .from("products")
        .select("id, product_name, unit_price, unit")
        .order("product_name");

      const { data: ord } = await supabase
        .from("orders")
        .select("*")
        .eq("id", orderId)
        .single();

      const { data: ordItems } = await supabase
        .from("order_items")
        .select("product_id, ordered_qty, unit_price")
        .eq("order_id", orderId);

      setProducts(prod || []);
      setOrder(ord);
      setItems(
        ordItems.map((i) => ({
          product_id: i.product_id,
          qty: i.ordered_qty,
          price: i.unit_price,
        }))
      );
    };

    loadData();
  }, [orderId]);

  /* ---------- Item Controls ---------- */

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { product_id: null, qty: "", price: 0 },
    ]);
  };

  const removeItem = (index) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  /**
   * IMPORTANT:
   * - allow empty qty while typing
   * - NEVER auto-delete on backspace
   */
  const updateItem = (index, field, value) => {
    const updated = [...items];

    if (field === "qty") {
      // allow empty string while typing
      if (value === "") {
        updated[index].qty = "";
        setItems(updated);
        return;
      }

      const qty = Number(value);
      if (isNaN(qty)) return;

      updated[index].qty = qty;
      setItems(updated);
      return;
    }

    if (field === "product_id") {
      const product = products.find(
        (p) => p.id === Number(value)
      );
      if (!product) return;

      updated[index] = {
        ...updated[index],
        product_id: product.id,
        price: product.unit_price,
      };

      setItems(updated);
      return;
    }

    updated[index][field] = value;
    setItems(updated);
  };

  const totalAmount = items.reduce(
    (sum, i) =>
      i.qty && Number(i.qty) > 0 ? sum + i.qty * i.price : sum,
    0
  );

  /* ---------- Save Edited Order ---------- */
  const saveChanges = async () => {
    // filter invalid qty items at save time
    const validItems = items.filter(
      (i) => i.qty && Number(i.qty) > 0
    );

    if (!validItems.length) {
      alert("Order must have at least one item with quantity > 0");
      return;
    }

    setLoading(true);

    const total = validItems.reduce(
      (sum, i) => sum + i.qty * i.price,
      0
    );

    /* 1️⃣ Update order */
    const { error: orderErr } = await supabase
      .from("orders")
      .update({
        status: "pending",
        total_amount: total,
        outstanding_amount: total,
        created_at: new Date(), // reset created_at to now
      })
      .eq("id", orderId);

    if (orderErr) {
      setLoading(false);
      alert(orderErr.message);
      return;
    }

    /* 2️⃣ Delete old items */
    await supabase
      .from("order_items")
      .delete()
      .eq("order_id", orderId);

    /* 3️⃣ Insert updated items */
    const payload = validItems.map((i) => ({
      order_id: Number(orderId),
      product_id: i.product_id,
      ordered_qty: i.qty,
      unit_price: i.price,
      // dispatched_qty untouched (defaults to 0)
    }));

    const { error: itemsErr } = await supabase
      .from("order_items")
      .insert(payload);

    if (itemsErr) {
      setLoading(false);
      alert(itemsErr.message);
      return;
    }

    navigate("/retailer/orders");
  };

  if (!order) return null;

  return (
    <DashboardLayout title={`Edit Order ${order.order_number}`
    } role="retailer">
      <div className="order-container">
        <h2>Edit Order</h2>
        {order.status == "cancelled" && (
          <>
            <p className="info-text">
              Order is currently cancelled.
            </p>
            <p className="info-text">
              Reason: <strong>{order.hold_reason}</strong>.
              Saving will reset
              status to <strong>Pending</strong>.
            </p>
          </>
        )}
        <button className="add-btn" onClick={addItem}>
          <FontAwesomeIcon icon={faPlus} /> Add Item
        </button>

        {items.map((item, i) => (
          <div className="order-row" key={i}>
            <select
              value={item.product_id ?? ""}
              onChange={(e) =>
                updateItem(i, "product_id", e.target.value)
              }
            >
              <option value="">Select product</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.product_name}
                </option>
              ))}
            </select>

            <input
              type="number"
              min="1"
              value={item.qty}
              onChange={(e) =>
                updateItem(i, "qty", e.target.value)
              }
            />

            <span className="unit">
              {
                products.find(
                  (p) => p.id === item.product_id
                )?.unit || "-"
              }
            </span>

            <span className="price">₹{item.price}</span>

            <button
              className="remove-btn"
              onClick={() => removeItem(i)}
            >
              <FontAwesomeIcon icon={faTrash} />
            </button>
          </div>
        ))}

        <div className="order-footer">
          <h3>Total: ₹{totalAmount}</h3>

          <button
            className="submit-btn"
            disabled={loading}
            onClick={saveChanges}
          >
            {loading ? (
              <>
                <FontAwesomeIcon icon={faSpinner} spin /> Saving...
              </>
            ) : (
              <>
                <FontAwesomeIcon icon={faRotateLeft} /> Reset to
                Pending
              </>
            )}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
