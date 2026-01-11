import { useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";
import { useNavigate } from "react-router-dom";

import DashboardLayout from "../layouts/DashBoardLayout";
import OrderTable from "../components/ui/OrderTable";

import { Button, Box, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";

export default function SalesmanOrders() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    setLoading(true);

    // 1️⃣ Logged-in user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    // 2️⃣ Get salesman profile id (NOT staff id)
    const { data: profile, error: profileErr } = await supabase
      .from("profiles")
      .select("id")
      .eq("id", user.id)
      .single();

    if (profileErr || !profile) {
      console.error("Profile fetch failed", profileErr);
      setLoading(false);
      return;
    }

    // 3️⃣ Fetch orders created by salesman
    const { data, error } = await supabase
      .from("orders")
      .select(`
        id,
        order_number,
        status,
        total_amount,
        created_at,
        retailers (
          shop_name
        )
      `)
      .eq("created_by_uuid", profile.id)
      .eq("created_by_role", "salesman")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Orders fetch failed", error);
      setLoading(false);
      return;
    }

    setRows(
      (data || []).map(o => ({
        id: o.id,
        order_number: o.order_number,
        retailer: o.retailers?.shop_name || "-",
        date: new Date(o.created_at).toLocaleDateString(),
        total: o.total_amount,
        status: o.status,
      }))
    );

    setLoading(false);
  };

  return (
    <DashboardLayout title="My Orders"
      role="salesman"
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          mb: 2,
          gap: 2,
          flexWrap: "wrap",
        }}
      >
        <Typography variant="h5">Orders</Typography>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate("/salesman/orders/new")}
        >
          New Order
        </Button>
      </Box>

      {loading ? (
        <Typography>Loading orders...</Typography>
      ) : (
        <OrderTable rows={rows} role="salesman" />
      )}
    </DashboardLayout>
  );
}
