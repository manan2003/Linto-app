import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../config/supabaseClient";
import GridMotion from "../components/ui/GridMotion";
import axios from "../api/axios";
import "../css/Auth.css";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleSend = async (e) => {
    e.preventDefault();
    setMessage("");

    const { data } = await axios.post("auth/check-provider", { email });

    if (!data.exists) {
      setMessage("This email is not registered");
    } else if (data.provider !== "email") {
      setMessage("User registered using " + data.provider);
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });

      if (error) setMessage(error.message);
      else setMessage("Password reset link sent to your email");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card glass">
        {/* LEFT */}
        <div className="auth-form">
          <img src="/Pooja_Ele_Logo.png" alt="Logo" className="logo" />

          <h2>Forgot Password</h2>
          <p className="subtitle">
            Enter your registered email to receive a password reset link.
          </p>

          <form onSubmit={handleSend}>
            <input
              type="email"
              placeholder="Registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <button className="primary-btn" type="submit">
              Send reset link
            </button>
          </form>

          {message && <p className="message">{message}</p>}

          <p className="footer-text">
            Want to login?{" "}
            <span onClick={() => navigate("/login")}>Login</span>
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
