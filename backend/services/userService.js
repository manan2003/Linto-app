import { supabaseAdmin } from "../config/supabaseAdmin.js";

export const approveUser = async (userId) => {
  const { error } = await supabaseAdmin
    .from("profiles")
    .update({ approved: true })
    .eq("id", userId);

  if (error) return { error: error.message }
  else {
    
  };

  return { success: true };
};

export const listUsers = async () => {
  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select("*");

  if (error) return { error: error.message };

  return { users: data };
};
