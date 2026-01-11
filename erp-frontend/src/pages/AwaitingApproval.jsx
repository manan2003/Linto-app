import React, { useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";
import { useNavigate } from "react-router-dom";
import "../css/AwaitingApproval.css";
import GridMotion from "../components/ui/GridMotion";

export default function AwaitingApproval() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const check = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return navigate("/signup");

      const user = session.user;

      const { data: prof, error } = await supabase
        .from("profiles")
        .select("approved, role")
        .eq("id", user.id)
        .maybeSingle(); // FIXED

      if (error) {
        console.log("Profile error:", error);
        setLoading(false);
        return;
      }

      // no profile row exists yet
      if (!prof) {
        setLoading(false);
        return;
      }

      if (prof.approved) return navigate(`/login`);

      setLoading(false);
    };

    check();
    const timer = setInterval(check, 6000);
    return () => clearInterval(timer);
  }, [navigate]);

  if (loading) {
    return <div className="approval-loading">Checking approval...</div>;
  }

  return (
    <div className="await-wrapper">
      <div className="background-layer"><GridMotion /></div>

      <div className="await-card">
        <h2>Approval Pending</h2>
        <p>Your account is awaiting admin approval.</p>
        <p>You will be redirected automatically once approved.</p>
        <div className="spinner"></div>
      </div>
    </div>
  );
}
