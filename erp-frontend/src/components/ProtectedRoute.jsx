import { Navigate, Outlet } from "react-router-dom";
import { supabase } from "../config/supabaseClient";
import { useEffect, useState } from "react";

export default function ProtectedRoute({ allowedRoles = [] }) {
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    const checkAccess = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        setAllowed(false);
        setLoading(false);
        return;
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", session.user.id)
        .single();

        if (profile.role === 'owner') {
           profile.role = 'admin';
        }

      if (error || !profile) {
        setAllowed(false);
        setLoading(false);
        return;
      }

      if (!allowedRoles.length || allowedRoles.includes(profile.role)) {
        setAllowed(true);
      } else {
        setAllowed(false);
      }

      setLoading(false);
    };

    checkAccess();
  }, [allowedRoles]);

  if (loading) return <div>Loading...</div>;
  return allowed ? <Outlet /> : <Navigate to="/" replace />;
}
