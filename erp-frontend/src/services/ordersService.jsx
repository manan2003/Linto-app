import { supabase } from "../config/supabaseClient";

export async function getUserOrders(userId) {
  return await supabase
    .from("orders")
    .select("*")
    .eq("created_by_uuid", userId)
    .order("created_at", { ascending: false });
}

export async function getCurrentOrder(userId) {
  return await supabase
    .from("orders")
    .select("*")
    .eq("created_by_uuid", userId)
    .eq("status", "in_progress")
    .single();
}

export async function getOrderStats(userId) {
  const completed = await supabase
    .from("orders")
    .select("id", { count: "exact" })
    .eq("created_by_uuid", userId)
    .eq("status", "completed");

  const pending = await supabase
    .from("orders")
    .select("id", { count: "exact" })
    .eq("placed_by", userId)
    .eq("status", "pending");

  const monthOrders = await supabase
    .rpc("orders_this_month", { user_id: userId });

  return {
    completed: completed.count || 0,
    pending: pending.count || 0,
    monthOrders: monthOrders.data || 0
  };
}
