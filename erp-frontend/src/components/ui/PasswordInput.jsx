import { useState } from "react";
import '../../css/PasswordInput.css'

export default function PasswordInput({ value, onChange, placeholder }) {
  const [show, setShow] = useState(false);

  return (
    <div className="password-wrapper">
      <input
        className="input-field"
        type={show ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required
      />

      <i
        className={`fa-regular ${show ? "fa-eye-slash" : "fa-eye"} toggle-eye`}
        onClick={() => setShow(!show)}
      />
    </div>
  );
}
