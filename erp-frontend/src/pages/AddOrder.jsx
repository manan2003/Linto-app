import { useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";
import { useNavigate, useLocation } from "react-router-dom";
import DashboardLayout from "../layouts/DashBoardLayout";
import "../css/AddOrder.css";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faPlus,
  faTrash,
  faCheckCircle,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";

export default function AddOrder() {
  const navigate = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const [role, setRole] = useState(null);
  const [retailerId, setRetailerId] = useState(null);
  const [retailers, setRetailers] = useState([]);

  /* ---------- Load Products ---------- */
  useEffect(() => {
    const loadProducts = async () => {
      const { data } = await supabase
        .from("products")
        .select("id, product_name, unit_price, unit")
        .order("product_name");

      setProducts(data || []);
    };

    loadProducts();
  }, []);

  /* ---------- Load User Context ---------- */
  useEffect(() => {
    const loadUserContext = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        navigate("/login", { replace: true });
        return;
      }

      const userId = session.user.id;

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", userId)
        .single();

      setRole(profile.role);

      /* Retailer creating order */
      if (profile.role === "retailer") {
        const { data: retailer } = await supabase
          .from("retailers")
          .select("id")
          .eq("user_uuid", userId)
          .single();

        setRetailerId(retailer.id);
      }

      /* Salesman creating order */
      if (profile.role === "salesman") {
        const { data } = await supabase
          .from("retailers")
          .select("id, shop_name")
          .order("shop_name");

        setRetailers(data || []);
      }
    };

    loadUserContext();
  }, [navigate]);

  /* ---------- PREFILL FROM DASHBOARD ---------- */
  useEffect(() => {
    if (location.state?.prefillProductId && products.length) {
      const product = products.find(
        (p) => p.id === location.state.prefillProductId
      );

      if (product) {
        setItems([
          {
            product_id: product.id,
            qty: 1,
            price: product.unit_price,
          },
        ]);
      }
    }
  }, [products, location.state]);

  /* ---------- Item Handlers ---------- */
  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { product_id: null, qty: 1, price: 0 },
    ]);
  };

  const updateItem = (index, field, value) => {
    const updated = [...items];

    if (field === "product_id") {
      const productId = Number(value);
      const product = products.find((p) => p.id === productId);
      if (!product) return;

      updated[index] = {
        ...updated[index],
        product_id: productId,
        price: product.unit_price,
      };
    } else {
      updated[index][field] = value;
    }

    setItems(updated);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const totalAmount = items.reduce(
    (sum, i) => sum + i.qty * i.price,
    0
  );

  /* ---------- Submit Order ---------- */
  const submitOrder = async () => {
    if (!items.length) {
      alert("Add at least one item");
      return;
    }

    if (role === "salesman" && !retailerId) {
      alert("Please select a retailer");
      return;
    }

    setLoading(true);

    const {
      data: { session },
    } = await supabase.auth.getSession();

    const userId = session.user.id;

    const { data: order, error } = await supabase
      .from("orders")
      .insert({
        created_by_uuid: userId,
        created_by_role: role,
        retailer_id: retailerId,
        status: "pending",
        total_amount: totalAmount,
        outstanding_amount: totalAmount,
      })
      .select()
      .single();

    if (error) {
      setLoading(false);
      alert(error.message);
      return;
    }

    const orderItems = items.map((i) => ({
      order_id: order.id,
      product_id: i.product_id,
      ordered_qty: i.qty,
      unit_price: i.price,
    }));

    const { error: itemsErr } = await supabase
      .from("order_items")
      .insert(orderItems);

    if (itemsErr) {
      setLoading(false);
      alert(itemsErr.message);
      return;
    }

    navigate(
      role === "salesman"
        ? "/salesman/orders"
        : "/retailer/orders"
    );
  };

  return (
    <DashboardLayout title="New Order">
      <div className="order-container">
        <h2>Add New Order</h2>

        {/* ---------- Role Context ---------- */}
        {role && (
          <div className={`order-context ${role}`}>
            {role === "retailer" ? (
              <p>
                You are placing an order for{" "}
                <strong>your shop</strong>.
              </p>
            ) : (
              <p>
                You are placing an order on behalf of a{" "}
                <strong>retailer</strong>.
              </p>
            )}
          </div>
        )}

        {/* ---------- Retailer Selector (Salesman) ---------- */}
        {role === "salesman" && (
          <div className="field retailer-select">
            <label>Retailer *</label>
            <select
              value={retailerId || ""}
              onChange={(e) =>
                setRetailerId(Number(e.target.value))
              }
            >
              <option value="">Select Retailer</option>
              {retailers.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.shop_name}
                </option>
              ))}
            </select>

            {!retailerId && (
              <span className="hint">
                Please select a retailer to continue
              </span>
            )}
          </div>
        )}

        {role === "salesman" && retailerId && (
          <div className="selected-retailer">
            Ordering for{" "}
            <strong>
              {
                retailers.find(
                  (r) => r.id === retailerId
                )?.shop_name
              }
            </strong>
          </div>
        )}

        {/* ---------- Add Item ---------- */}
        <button
          className="add-btn"
          onClick={addItem}
          disabled={role === "salesman" && !retailerId}
        >
          <FontAwesomeIcon icon={faPlus} /> Add Item
        </button>

        {/* ---------- Order Items ---------- */}
        {items.map((item, i) => (
          <div className="order-row" key={i}>
            <div className="field">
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
            </div>

            <div className="field">
              <input
                type="number"
                min="1"
                value={item.qty}
                onChange={(e) =>
                  updateItem(i, "qty", Number(e.target.value))
                }
              />
            </div>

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

        {/* ---------- Footer ---------- */}
        <div className="order-footer">
          <h3>Total: ₹{totalAmount}</h3>

          <button
            className="submit-btn"
            disabled={
              loading ||
              (role === "salesman" && !retailerId)
            }
            onClick={submitOrder}
          >
            {loading ? (
              <>
                <FontAwesomeIcon icon={faSpinner} spin /> Saving...
              </>
            ) : (
              <>
                <FontAwesomeIcon icon={faCheckCircle} /> Place Order
              </>
            )}
          </button>
        </div>
      </div>
    </DashboardLayout>
  );
}
