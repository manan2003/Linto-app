import { supabaseAdmin } from "../config/supabaseAdmin.js";

export const checkProvider = async (email) => {
  const { data, error } = await supabaseAdmin.auth.admin.listUsers();

  if (error) return { error: error.message };

  const user = data.users.find((u) => u.email === email);

  if (!user)
    return { exists: false, provider: null };

  const provider = user.app_metadata?.provider || "email";

  return {
    exists: true,
    provider
  };
};
