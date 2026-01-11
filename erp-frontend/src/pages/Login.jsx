import { useState } from "react";
import { supabase } from "../config/supabaseClient";
import { useNavigate } from "react-router-dom";
import GridMotion from "../components/ui/GridMotion";
import PasswordInput from "../components/ui/PasswordInput";
import "../css/Auth.css";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
      return;
    }

    const userId = data?.session?.user?.id;
    if (!userId) {
      setMessage("Login failed");
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (!profile) {
      setMessage("Profile not found");
      return;
    }

    profile.role === "owner" ? (profile.role = "admin") : profile.role;

    profile.approved
      ? navigate(`/dashboard/${profile.role}`)
      : navigate("/awaiting-approval");
  };

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) alert(error.message);
  };

  return (
    <div className="auth-page">
      <div className="auth-card glass">
        {/* LEFT */}
        <div className="auth-form">
          <img src="/Pooja_Ele_Logo.png" alt="Logo" className="logo" />

          <h2>Log In</h2>
          <p className="subtitle">
            Welcome to Pooja Electricals Portal.
            <br />
            Please enter your email and password.
          </p>

          <form onSubmit={handleLogin}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              autoFocus
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <PasswordInput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
            />

            {/* FORGOT PASSWORD */}
            <div className="forgot-row">
              <span
                className="forgot-link"
                onClick={() => navigate("/forgot-password")}
              >
                Forgot password?
              </span>
            </div>

            <button className="primary-btn" type="submit">
              Login
            </button>
          </form>

          {message && <p className="message">{message}</p>}

          <div className="divider">OR</div>

          <button className="google-btn" onClick={handleGoogleLogin}>
            <img
              src="https://www.svgrepo.com/show/475656/google-color.svg"
              alt="Google"
            />
            Continue with Google
          </button>

          <p className="footer-text">
            Don’t have an account?{" "}
            <span onClick={() => navigate("/signup")}>Sign up</span>
          </p>
        </div>

        {/* RIGHT */}
        <div className="auth-grid">
          <GridMotion />
        </div>
      </div>
    </div>
  );
}
