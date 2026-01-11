import React, { useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";
import { useNavigate } from "react-router-dom";
import GridMotion from "../components/ui/GridMotion";
import "../css/Auth.css";

export default function Onboarding() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    name: "",
    company_name: "",
    phone: "",
    address: "",
    role: "retailer",
  });

  /* ---------- LOAD PROFILE ---------- */
  useEffect(() => {
    const loadProfile = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        navigate("/signup");
        return;
      }

      const user = session.user;

      const { data: prof } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      setForm({
        name: prof?.name || user.user_metadata?.full_name || "",
        company_name: prof?.company_name || "",
        phone: prof?.phone || "",
        address: prof?.address || "",
        role: prof?.role || "retailer",
      });

      setLoading(false);
    };

    loadProfile();
  }, [navigate]);

  /* ---------- FORM UPDATE ---------- */
  const updateForm = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  /* ---------- SAVE PROFILE ---------- */
  const saveProfile = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    const user = session.user;

    if (!form.name || !form.phone) {
      alert("Name and phone are required");
      return;
    }

    if (form.role === "retailer") {
      if (!form.company_name || !form.address) {
        alert("Company name and address are required for retailers");
        return;
      }
    }

    /* ---------- DUPLICATE CHECKS ---------- */
    const phoneCheck = await supabase
      .from("profiles")
      .select("id")
      .eq("phone", form.phone)
      .neq("id", user.id);

    if (phoneCheck.data?.length) {
      alert("Phone number already exists");
      return;
    }

    /* ---------- PROFILES UPSERT ---------- */
    const { error: profileError } = await supabase.from("profiles").upsert(
      {
        id: user.id,
        name: form.name,
        email: user.email,
        company_name: form.role === "retailer" ? form.company_name : null,
        phone: form.phone,
        role: form.role,
        is_onboarded: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    if (profileError) {
      alert("Failed to save profile");
      return;
    }

    /* ---------- RETAILER ---------- */
    if (form.role === "retailer") {
      const { error } = await supabase.from("retailers").upsert(
        {
          user_uuid: user.id,
          shop_name: form.company_name,
          owner_name: form.name,
          phone: form.phone,
          address: form.address,
        },
        { onConflict: "user_uuid" }
      );

      if (error) {
        alert("Failed to save retailer");
        return;
      }
    }

    /* ---------- STAFF (NON-RETAILER) ---------- */
    if (form.role !== "retailer") {
      const { error } = await supabase.from("staff").upsert(
        {
          primary_user_id: user.id,
          full_name: form.name,
          phone: form.phone,
          role: form.role,
        },
        { onConflict: "primary_user_id" }
      );

      if (error) {
        alert("Failed to save staff");
        return;
      }
    }

    navigate("/awaiting-approval");
  };

  if (loading) {
    return (
      <div className="auth-page">
        <div className="auth-grid">
          <GridMotion />
        </div>
        <div className="auth-card glass">
          <p className="message">Loading...</p>
        </div>
      </div>
    );
  }

  const isRetailer = form.role === "retailer";

  return (
    <div className="auth-page">
      <div className="auth-card glass">
        {/* LEFT */}
        <div className="auth-form">
          <img src="/Pooja_Ele_Logo.png" alt="Logo" className="logo" />

          <h2>Complete Your Profile</h2>
          <p className="subtitle">Please provide the details below.</p>

          <input
            name="name"
            placeholder="Full Name"
            value={form.name}
            onChange={updateForm}
          />

          {isRetailer && (
            <input
              name="company_name"
              placeholder="Company Name"
              value={form.company_name}
              onChange={updateForm}
            />
          )}

          <input
            name="phone"
            placeholder="Phone"
            value={form.phone}
            onChange={updateForm}
          />

          {isRetailer && (
            <textarea
              name="address"
              placeholder="Address"
              className="input-textarea"
              value={form.address}
              onChange={updateForm}
            />
          )}

          <select
            name="role"
            className="role-select"
            value={form.role}
            onChange={updateForm}
          >
            <option value="retailer">Retailer</option>
            <option value="salesman">Salesman</option>
            <option value="dispatch">Dispatch</option>
            <option value="billing">Billing</option>
            <option value="admin">Admin</option>
          </select>

          <button className="primary-btn" onClick={saveProfile}>
            Save & Continue
          </button>
        </div>

        {/* RIGHT */}
        <div className="auth-grid">
          <GridMotion />
        </div>
      </div>
    </div>
  );
}
