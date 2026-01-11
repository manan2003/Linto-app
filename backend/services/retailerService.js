import { supabaseAdmin } from "../config/supabaseAdmin.js";

export const validateRetailer = async ({ name, company_name, phone }) => {
  const { data, error } = await supabaseAdmin
    .from("retailers")
    .select("id")
    .or(`owner_name.eq.${name},shop_name.eq.${company_name},phone.eq.${phone}`);

  if (error) return { error: error.message };

  return { duplicate: data.length > 0 };
};


