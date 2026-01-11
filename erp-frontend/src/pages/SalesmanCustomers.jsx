import { useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";
import DashboardLayout from "../layouts/DashBoardLayout";
import { Box, Typography } from "@mui/material";

export default function SalesmanCustomers() {
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    const { data } = await supabase
      .from("customers")
      .select("*")
      .order("shop_name");

    setCustomers(data || []);
  };

  return (
    <DashboardLayout title="Customers">
      {customers.map(c => (
        <Box
          key={c.id}
          sx={{
            p: 2,
            mb: 1,
            border: "1px solid #1e293b",
            borderRadius: 2,
          }}
        >
          <Typography fontWeight={600}>{c.shop_name}</Typography>
          <Typography fontSize={13}>{c.phone}</Typography>
        </Box>
      ))}
    </DashboardLayout>
  );
}
