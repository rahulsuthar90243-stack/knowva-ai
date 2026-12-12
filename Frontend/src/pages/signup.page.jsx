import { useState } from "react";
import { loginUser, registerUser } from "../services/userService";

const styles = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');

.kv-page {
  min-height: 100vh;
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  overflow-y: auto;
  background: #07111f;
  font-family: 'Plus Jakarta Sans', system-ui, -apple-system, 'Segoe UI', sans-serif;
  color: #e2e8f0;
  box-sizing: border-box;
}
.kv-page *, .kv-page *::before, .kv-page *::after { box-sizing: border-box; }

.kv-logo {
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background: #7c3aed;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
}

.kv-title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: #bfe0ff;
  letter-spacing: -0.01em;
  text-align: center;
}
.kv-subtitle {
  margin: 8px 0 24px;
  font-size: 12px;
  font-weight: 600;
  color: #d6c9a8;
  text-align: center;
}

.kv-card {
  width: 100%;
  max-width: 400px;
  padding: 20px;
  background: #121b29;
  border: 1px solid #263246;
  border-radius: 12px;
}

.kv-google {
  width: 100%;
  height: 42px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  background: #1a2331;
  border: 1px solid #2b374a;
  border-radius: 6px;
  color: #f1f5f9;
  font: 700 12px 'Plus Jakarta Sans', sans-serif;
  cursor: pointer;
  transition: background 0.15s;
}
.kv-google:hover { background: #212c3d; }

.kv-divider {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 18px 0 16px;
  color: #a7b3c4;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}
.kv-divider::before, .kv-divider::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #2b374a;
}

.kv-field { margin-bottom: 14px; }
.kv-label {
  display: block;
  margin-bottom: 6px;
  font-size: 11px;
  font-weight: 800;
  color: #bfe0ff;
}
.kv-input-wrap { position: relative; }
.kv-input {
  width: 100%;
  height: 44px;
  padding: 0 12px;
  background: #030a14;
  border: 1px solid #2b374a;
  border-radius: 6px;
  color: #e2e8f0;
  font: 600 14px 'Plus Jakarta Sans', sans-serif;
  outline: none;
  transition: border-color 0.15s, box-shadow 0.15s;
}
.kv-input::placeholder { color: #cbd5e1; font-weight: 500; }
.kv-input:focus {
  border-color: #7c3aed;
  box-shadow: 0 0 0 2px rgba(124, 58, 237, 0.3);
}
.kv-input.has-icon { padding-right: 28px; }
.kv-input.invalid { border-color: #f87171; }

.kv-eye {
  position: absolute;
  top: 0;
  right: 0;
  height: 100%;
  width: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: none;
  border: 0;
  color: #cbd5e1;
  cursor: pointer;
}
.kv-eye:focus-visible { outline: 2px solid #7c3aed; border-radius: 4px; }

.kv-hint {
  margin: 6px 0 0;
  font-size: 11px;
  font-weight: 600;
  color: #a7b3c4;
}
.kv-error {
  margin: 6px 0 0;
  font-size: 11px;
  font-weight: 600;
  color: #f87171;
}
.kv-success { margin: 8px 0 0; font-size: 12px; font-weight: 600; color: #86efac; }

.kv-terms {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 14px 0 16px;
  font-size: 11px;
  font-weight: 600;
  color: #cbd5e1;
  cursor: pointer;
}
.kv-terms input {
  appearance: none;
  -webkit-appearance: none;
  width: 16px;
  height: 16px;
  margin: 0;
  flex-shrink: 0;
  border-radius: 50%;
  background: #030a14;
  border: 1px solid #2b374a;
  cursor: pointer;
  display: grid;
  place-content: center;
}
.kv-terms input:checked { background: #7c3aed; border-color: #7c3aed; }
.kv-terms input:checked::after {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #fff;
}
.kv-terms input:focus-visible { outline: 2px solid #7c3aed; outline-offset: 2px; }
.kv-terms a, .kv-link {
  color: #8ec5ff;
  font-weight: 700;
  text-decoration: none;
}
.kv-terms a:hover, .kv-link:hover { text-decoration: underline; }

.kv-submit {
  width: 100%;
  height: 44px;
  background: #7c3aed;
  border: 0;
  border-radius: 6px;
  color: #fff;
  font: 700 14px 'Plus Jakarta Sans', sans-serif;
  cursor: pointer;
  transition: background 0.15s, opacity 0.15s;
}
.kv-submit:hover { background: #6d28d9; }
.kv-submit:disabled { opacity: 0.6; cursor: not-allowed; }
.kv-submit:focus-visible { outline: 2px solid #c4b5fd; outline-offset: 2px; }

.kv-signin {
  margin-top: 24px;
  font-size: 12px;
  font-weight: 600;
  color: #9fc4f0;
  text-align: center;
}

/* Scale up on larger screens so the form stays comfortably readable */
@media (min-width: 640px) {
  .kv-card { max-width: 440px; padding: 24px; border-radius: 14px; }
  .kv-logo { width: 44px; height: 44px; border-radius: 12px; margin-bottom: 20px; }
  .kv-title { font-size: 26px; }
  .kv-subtitle { font-size: 13px; margin: 10px 0 30px; }
  .kv-google { height: 44px; font-size: 14px; gap: 10px; border-radius: 8px; }
  .kv-divider { font-size: 12px; margin: 20px 0 18px; }
  .kv-field { margin-bottom: 16px; }
  .kv-label { font-size: 12px; margin-bottom: 7px; }
  .kv-input { height: 44px; font-size: 14px; padding: 0 14px; border-radius: 8px; }
  .kv-input.has-icon { padding-right: 40px; }
  .kv-eye { width: 40px; }
  .kv-hint, .kv-error { font-size: 12px; margin-top: 8px; }
  .kv-terms { font-size: 12px; gap: 9px; margin: 14px 0 18px; }
  .kv-terms input { width: 16px; height: 16px; }
  .kv-terms input:checked::after { width: 6px; height: 6px; }
  .kv-submit { height: 44px; font-size: 14px; border-radius: 8px; }
  .kv-signin { font-size: 13px; margin-top: 30px; }
}

@media (prefers-reduced-motion: reduce) {
  .kv-page * { transition: none !important; }
}
`;

const SparkleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M9.9 4.6 11 8.2a2 2 0 0 0 1.3 1.3l3.6 1.1a.4.4 0 0 1 0 .8l-3.6 1.1a2 2 0 0 0-1.3 1.3L9.9 17.4a.4.4 0 0 1-.8 0L8 13.8a2 2 0 0 0-1.3-1.3L3.1 11.4a.4.4 0 0 1 0-.8l3.6-1.1A2 2 0 0 0 8 8.2l1.1-3.6a.4.4 0 0 1 .8 0Z" />
    <path d="M19 3v4M17 5h4M19 17v4M17 19h4" />
  </svg>
);

const GoogleIcon = () => (
  <svg width="14" height="14" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.9 2.4 30.4 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.5-4.2 7-10.3 7-17.6z" />
    <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
  </svg>
);

const EyeIcon = ({ off }) => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {off ? (
      <>
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
        <path d="m1 1 22 22" />
      </>
    ) : (
      <>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </>
    )}
  </svg>
);

export default function Register({ onAuthenticated }) {
  const [isLogin, setIsLogin] = useState(false);
  const [form, setForm] = useState({ fullName: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined, submit: undefined }));
    setSuccess("");
  };

  const validate = () => {
    const next = {};
    if (!isLogin && !form.fullName.trim()) next.fullName = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = "Enter a valid work email.";
    if (!isLogin && !/^(?=.*[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/.test(form.password)) {
      next.password = "Use at least 8 characters with a number or symbol.";
    }
    if (isLogin && !form.password) next.password = "Enter your password.";
    if (!isLogin && !agreed) next.terms = "Agree to the Terms and Privacy Policy to continue.";
    return next;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    try {
      const result = isLogin
        ? await loginUser({ email: form.email.trim(), password: form.password })
        : await registerUser({ username: form.fullName.trim(), email: form.email.trim(), password: form.password });
      onAuthenticated?.(result.user || result);
    } catch (error) {
      setErrors((prev) => ({ ...prev, submit: error.message || (isLogin ? "Could not sign in. Please try again." : "Could not create your account. Please try again.") }));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = () => {
    // TODO: hook up Google OAuth here
    console.log("Continue with Google");
  };

  return (
    <>
      <style>{styles}</style>
      <main className="kv-page">
        <div className="kv-logo">
          <SparkleIcon />
        </div>
        <h1 className="kv-title">{isLogin ? "Sign in to Knowva AI" : "Create your Knowva AI account"}</h1>
        <p className="kv-subtitle">Upload PDF, DOCX, and TXT files for cited AI answers.</p>

        <div className="kv-card">
          <button type="button" className="kv-google" onClick={handleGoogle}>
            <GoogleIcon />
            Continue with Google
          </button>

          <div className="kv-divider">{isLogin ? "sign in with email" : "or register with email"}</div>

          <form onSubmit={handleSubmit} noValidate autoComplete="off">
            {!isLogin && <div className="kv-field">
              <label className="kv-label" htmlFor="fullName">Full name</label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                autoComplete="off"
                className={`kv-input${errors.fullName ? " invalid" : ""}`}
                value={form.fullName}
                onChange={handleChange}
              />
              {errors.fullName && <p className="kv-error">{errors.fullName}</p>}
            </div>}

            <div className="kv-field">
              <label className="kv-label" htmlFor="email">Work email</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="off"
                className={`kv-input${errors.email ? " invalid" : ""}`}
                value={form.email}
                onChange={handleChange}
              />
              {errors.email && <p className="kv-error">{errors.email}</p>}
            </div>

            <div className="kv-field" style={{ marginBottom: 0 }}>
              <label className="kv-label" htmlFor="password">Password</label>
              <div className="kv-input-wrap">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isLogin ? "off" : "new-password"}
                  placeholder={isLogin ? "Enter your password" : "Create a password"}
                  className={`kv-input has-icon${errors.password ? " invalid" : ""}`}
                  value={form.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="kv-eye"
                  onClick={() => setShowPassword((s) => !s)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <EyeIcon off={showPassword} />
                </button>
              </div>
              <p className={errors.password ? "kv-error" : "kv-hint"}>
                {isLogin ? "Enter your account password." : "Use at least 8 characters with a number or symbol."}
              </p>
            </div>

            {!isLogin && <label className="kv-terms">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => {
                  setAgreed(e.target.checked);
                  setErrors((prev) => ({ ...prev, terms: undefined }));
                }}
              />
              <span>
                I agree to Knowva AI's <a href="/terms">Terms</a> and <a href="/privacy">Privacy Policy</a>.
              </span>
            </label>}
            {errors.terms && <p className="kv-error" style={{ marginTop: -6, marginBottom: 10 }}>{errors.terms}</p>}
            {errors.submit && <p className="kv-error" role="alert">{errors.submit}</p>}
            {success && <p className="kv-success" role="status">{success}</p>}

            <button type="submit" className="kv-submit" disabled={loading}>
              {loading ? (isLogin ? "Signing in…" : "Creating account…") : (isLogin ? "Sign In" : "Create Account")}
            </button>
          </form>
        </div>

        <p className="kv-signin">
          {isLogin ? "Need an account? " : "Already have an account? "}
          <a href="#auth" className="kv-link" onClick={(event) => { event.preventDefault(); setIsLogin((current) => !current); setErrors({}); setSuccess(""); }}>
            {isLogin ? "Create account" : "Sign in"}
          </a>
        </p>
      </main>
    </>
  );
}
