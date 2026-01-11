import { useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";
import { useNavigate } from "react-router-dom";

import DashboardLayout from "../layouts/DashBoardLayout";
import OrderTable from "../components/ui/OrderTable";

import AddIcon from "@mui/icons-material/Add";
import { Button, Box, Typography } from "@mui/material";

export default function RetailerOrders() {
  const navigate = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrders = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) return;

      const userId = session.user.id;

      const { data, error } = await supabase
        .from("orders")
        .select(`
          id,
          order_number,
          status,
          total_amount,
          created_at,
          order_items(count)
        `)
        .eq("created_by_uuid", userId)
        .order("created_at", { ascending: false });

      if (error) return;

      setRows(
        data.map((o) => ({
          id: o.id,
          order_number: o.order_number,
          date: new Date(o.created_at).toLocaleDateString(),
          items: o.order_items?.[0]?.count || 0,
          total: o.total_amount,
          status: o.status,
        }))
      );

      setLoading(false);
    };

    loadOrders();
  }, []);

  return (
    <DashboardLayout
      title="My Orders"
      role ="retailer"
      menuItems={[
        { label: "Dashboard", path: "/dashboard/retailer" },
        { label: "Orders", path: "/retailer/orders" },
        { label: "Payments", path: "/retailer/payments" },
        { label: "Profile", path: "/retailer/profile" },
      ]}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 2,
          gap: 2,
          flexWrap: "wrap",
          "@media (max-width: 600px)": {
            flexDirection: "column",
            alignItems: "stretch",
          },
        }}
      >
        <Typography
          variant="h5"
          sx={{
            fontWeight: 600,
            "@media (max-width: 600px)": {
              fontSize: "18px",
            },
          }}
        >
          Orders
        </Typography>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate("/retailer/orders/new")}
          sx={{
            "@media (max-width: 600px)": {
              width: "100%",
            },
          }}
        >
          Add New Order
        </Button>
      </Box>

      {loading ? (
        <Typography>Loading orders...</Typography>
      ) : (
        <Box sx={{ width: "100%", overflowX: "auto" }}>
          <OrderTable rows={rows} role="retailer" />
        </Box>
      )}
    </DashboardLayout>
  );
}
