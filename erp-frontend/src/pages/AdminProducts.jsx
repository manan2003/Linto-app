import { useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";
import DashboardLayout from "../layouts/DashBoardLayout";
import "../css/AdminProducts.css";

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);

  const [form, setForm] = useState({
    product_name: "",
    sku: "",
    unit: "",
    unit_price: "",
  });

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error) setProducts(data || []);
    setLoading(false);
  };

  const openAdd = () => {
    setEditing(null);
    setForm({
      product_name: "",
      sku: "",
      unit: "",
      unit_price: "",
    });
    setFormOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p.id);
    setForm({
      product_name: p.product_name,
      sku: p.sku || "",
      unit: p.unit,
      unit_price: p.unit_price,
    });
    setFormOpen(true);
  };

  const saveProduct = async () => {
    if (!form.product_name || !form.unit || !form.unit_price) return;

    const payload = {
      product_name: form.product_name,
      sku: form.sku || null,
      unit: form.unit,
      unit_price: form.unit_price,
    };

    if (editing) {
      await supabase
        .from("products")
        .update(payload)
        .eq("id", editing);
    } else {
      await supabase.from("products").insert(payload);
    }

    setFormOpen(false);
    loadProducts();
  };

  return (
    <DashboardLayout title="Products" role="admin">
      <div className="products-page">
        <div className="page-header">
          <h2>Products</h2>
          <button className="primary" onClick={openAdd}>
            + Add Product
          </button>
        </div>

        {loading ? (
          <p>Loading products...</p>
        ) : products.length === 0 ? (
          <p>No products found</p>
        ) : (
          <>
            {/* DESKTOP TABLE */}
            <div className="desktop-only">
              <table className="products-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>SKU</th>
                    <th>Unit</th>
                    <th>Unit Price</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((p) => (
                    <tr key={p.id}>
                      <td>{p.product_name}</td>
                      <td>{p.sku || "-"}</td>
                      <td>{p.unit}</td>
                      <td>₹{p.unit_price}</td>
                      <td className="actions">
                        <button onClick={() => openEdit(p)}>
                          Edit
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* MOBILE CARDS */}
            <div className="mobile-only">
              {products.map((p) => (
                <div key={p.id} className="product-card">
                  <div className="product-header">
                    <strong>{p.product_name}</strong>
                  </div>

                  <div className="product-info">
                    <div>SKU: {p.sku || "-"}</div>
                    <div>Unit: {p.unit}</div>
                    <div>Price: ₹{p.unit_price}</div>
                  </div>

                  <div className="product-actions">
                    <button onClick={() => openEdit(p)}>
                      Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ADD / EDIT MODAL */}
        {formOpen && (
          <div className="modal-backdrop">
            <div className="modal">
              <h3>{editing ? "Edit Product" : "Add Product"}</h3>

              <input
                placeholder="Product Name"
                value={form.product_name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    product_name: e.target.value,
                  })
                }
              />

              <input
                placeholder="SKU (optional)"
                value={form.sku}
                onChange={(e) =>
                  setForm({ ...form, sku: e.target.value })
                }
              />

              <input
                placeholder="Unit (kg, pcs, box)"
                value={form.unit}
                onChange={(e) =>
                  setForm({ ...form, unit: e.target.value })
                }
              />

              <input
                type="number"
                placeholder="Unit Price"
                value={form.unit_price}
                onChange={(e) =>
                  setForm({
                    ...form,
                    unit_price: e.target.value,
                  })
                }
              />

              <div className="modal-actions">
                <button className="primary" onClick={saveProduct}>
                  Save
                </button>
                <button
                  className="secondary"
                  onClick={() => setFormOpen(false)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
