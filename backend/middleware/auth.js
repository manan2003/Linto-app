import { supabaseAdmin } from "../config/supabaseAdmin.js";

export const verifyUser = async (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token)
    return res.status(401).json({ error: "Missing access token" });

  const { data, error } = await supabaseAdmin.auth.getUser(token);

  if (error || !data?.user)
    return res.status(401).json({ error: "Invalid token" });

  req.user = data.user;
  next();
};
