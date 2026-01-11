import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../config/supabaseClient";
import GridMotion from "../components/ui/GridMotion";
import PasswordInput from "../components/ui/PasswordInput";
import "../css/Auth.css";


export default function Signup() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");

  const emailExists = async (value) => {
    const { data } = await supabase
      .from("profiles")
      .select("email")
      .eq("email", value)
      .maybeSingle();

    return !!data;
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setMessage("");

    const exists = await emailExists(email);
    if (exists) {
      setMessage("Email already in use.");
      return;
    }

    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("OTP sent to your email.");
      setStep(2);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setMessage("");

    const { error } = await supabase.auth.verifyOtp({
      email,
      token: otp,
      type: "email",
    });

    if (error) {
      setMessage("Invalid OTP. Please try again.");
    } else {
      setMessage("Signup successful! Redirecting...");
      setTimeout(() => navigate("/onboarding"), 1200);
    }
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
      {/* CARD */}
      <div className="auth-card glass">
        {/* LEFT */}
        <div className="auth-form">
          <img src="/Pooja_Ele_Logo.png" alt="Logo" className="logo" />

          <h2>{step === 1 ? "Create Account" : "Verify OTP"}</h2>

          <p className="subtitle">
            {step === 1
              ? "Create your Pooja Electricals account."
              : "Enter the OTP sent to your email."}
          </p>

          {/* STEP 1 */}
          {step === 1 && (
            <form onSubmit={handleSignup}>
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <PasswordInput
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
              />

              <button className="primary-btn" type="submit">
                Create Account
              </button>
            </form>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <form onSubmit={handleVerifyOTP}>
              <input
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />

              <button className="primary-btn" type="submit">
                Verify OTP
              </button>
            </form>
          )}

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
            Already have an account?{" "}
            <span onClick={() => navigate("/login")}>Log in</span>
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
