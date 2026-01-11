import { useState } from "react";
import { supabase } from "../config/supabaseClient";
import GridMotion from "../components/ui/GridMotion";
import PasswordInput from "../components/ui/PasswordInput";
import { useNavigate } from "react-router-dom";
import "../css/Auth.css";

export default function ResetPassword() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleReset = async (e) => {
    e.preventDefault();
    setMessage("");

    if (password !== confirm) {
      setMessage("Passwords do not match");
      return;
    }

    const { error } = await supabase.auth.updateUser({ password });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Password updated. You can login now");
      navigate("/login");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card glass">
        {/* LEFT */}
        <div className="auth-form">
          <img src="/Pooja_Ele_Logo.png" alt="Logo" className="logo" />

          <h2>Reset Password</h2>
          <p className="subtitle">
            Enter and confirm your new password.
          </p>

          <form onSubmit={handleReset}>
            <PasswordInput
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New password"
            />

            <PasswordInput
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="Confirm password"
            />

            <button className="primary-btn" type="submit">
              Update Password
            </button>
          </form>

          {message && <p className="message">{message}</p>}
        </div>

        {/* RIGHT */}
        <div className="auth-grid">
          <GridMotion />
        </div>
      </div>
    </div>
  );
}
