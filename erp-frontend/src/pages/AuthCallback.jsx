import React, { useEffect } from "react";
import { supabase } from "../config/supabaseClient";
import { useNavigate } from "react-router-dom";
import "../css/AuthCallback.css";

export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    const handleAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return navigate("/signup");
     
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (!profile) {
        await supabase.from("profiles").insert({
          id: user.id,
          email: user.email,
          name: user.user_metadata.full_name,
        });
        return navigate("/onboarding");
      }

      if (!profile.is_onboarded) return navigate("/onboarding");
      if (!profile.approved) return navigate("/awaiting-approval");

      navigate(`/dashboard/${profile.role}`);
    };

    handleAuth();
  }, [navigate]);

  return (
    <div className="auth-loading">
      <div className="spinner"></div>
      <p>Signing you in...</p>
    </div>
  );
}
