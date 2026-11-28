import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  confirmEmail,
  forgotPassword,
  loginWithGoogle,
  needsEmailConfirmation,
  resendVerificationEmail,
  resetPassword,
  sendLoginCode,
  verifyLoginCode,
} from "../utils/auth";
import { GOOGLE_CLIENT_ID, renderGoogleButton } from "../utils/googleSignIn";

const PRIMARY = "#0D9488";
const inputCls =
  "h-12 w-full rounded-xl border border-[#CFEAE6] bg-white px-4 text-[14px] text-[#18181B] outline-none placeholder:text-[#B4B2C4] transition focus:border-[#0D9488] focus:ring-4 focus:ring-[#0D9488]/10 disabled:opacity-60";
const linkCls = "font-semibold hover:underline";

function Message({ message }) {
  if (!message?.text) return null;
  const error = message.type === "error";
  return (
    <div
      className={`mt-5 rounded-xl border px-4 py-3 text-[13px] font-medium leading-5 ${
        error ? "border-red-200 bg-red-50 text-red-600" : "border-[#0D9488]/20 bg-[#0D9488]/5 text-[#0D9488]"
      }`}
      role={error ? "alert" : "status"}
    >
      {message.text}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="grid gap-2 text-left">
      <span className="text-[13.5px] font-semibold text-[#18181B]">{label}</span>
      {children}
    </label>
  );
}

function Submit({ busy, busyText, children }) {
  return (
    <button
      type="submit"
      disabled={busy}
      aria-busy={busy}
      className="mt-2 inline-flex h-[50px] items-center justify-center gap-2 rounded-full text-[15px] font-semibold text-white shadow-[0_14px_28px_-10px_rgba(13,148,136,0.6)] transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60"
      style={{ backgroundColor: PRIMARY }}
    >
      {busy && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
      {busy ? busyText : children}
    </button>
  );
}

function AccountShell({ title, subtitle, message, children, footer }) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-white font-['Inter']">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage: "radial-gradient(circle, #E3F5F2 1.5px, transparent 1.5px), radial-gradient(circle, #E3F5F2 1.5px, transparent 1.5px)",
          backgroundSize: "28px 28px",
          backgroundPosition: "0 0, 14px 14px",
        }}
      />
      <div className="relative mx-auto flex min-h-screen max-w-[420px] flex-col justify-center px-6 py-10">
        <h1 className="font-['Poppins'] text-[1.7rem] font-bold leading-tight text-[#18181B]">{title}</h1>
        {subtitle && <p className="mt-2 text-[13.5px] text-[#6B6A7B]">{subtitle}</p>}
        <Message message={message} />
        {children}
        {footer && <p className="mt-6 text-center text-[13px] text-[#9291A5]">{footer}</p>}
      </div>
    </main>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const result = await forgotPassword(email.trim());
    setBusy(false);
    setMessage({ type: result.success ? "success" : "error", text: result.message });
  };

  return (
    <AccountShell
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a link to choose a new one."
      message={message}
      footer={<>Remembered it? <Link to="/login" className={linkCls} style={{ color: PRIMARY }}>Back to sign in</Link></>}
    >
      <form className="mt-6 grid gap-4" onSubmit={submit}>
        <Field label="Email">
          <input type="email" autoComplete="email" placeholder="you@example.com" className={inputCls}
                 value={email} onChange={(e) => setEmail(e.target.value)} required disabled={busy} />
        </Field>
        <Submit busy={busy} busyText="Sending...">Send reset link</Submit>
      </form>
    </AccountShell>
  );
}

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get("token") || "";
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(token ? null : { type: "error", text: "This link is missing its code. Ask for a new link." });

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) return setMessage({ type: "error", text: "Use at least 8 characters." });
    if (form.password !== form.confirm) return setMessage({ type: "error", text: "The two passwords don't match." });
    setBusy(true);
    const result = await resetPassword(token, form.password);
    setBusy(false);
    setMessage({ type: result.success ? "success" : "error", text: result.message });
    if (result.success) setTimeout(() => navigate("/login"), 1500);
  };

  return (
    <AccountShell
      title="Choose a new password"
      subtitle="You'll be logged out on all devices, then you can sign in with the new password."
      message={message}
      footer={<>Link expired? <Link to="/forgot-password" className={linkCls} style={{ color: PRIMARY }}>Send a new one</Link></>}
    >
      <form className="mt-6 grid gap-4" onSubmit={submit}>
        <Field label="New password">
          <input type="password" autoComplete="new-password" minLength={8} maxLength={72} className={inputCls}
                 value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required disabled={busy || !token} />
        </Field>
        <Field label="Repeat new password">
          <input type="password" autoComplete="new-password" maxLength={72} className={inputCls}
                 value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} required disabled={busy || !token} />
        </Field>
        <Submit busy={busy} busyText="Saving...">Save new password</Submit>
      </form>
    </AccountShell>
  );
}

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [message, setMessage] = useState({ type: "info", text: "Confirming your email..." });
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return; // a link works once, so don't send it twice in development's double render
    started.current = true;
    if (!token) {
      setMessage({ type: "error", text: "This link is missing its code. Ask for a new link." });
      return;
    }
    confirmEmail(token).then((result) =>
      setMessage({ type: result.success ? "success" : "error", text: result.success ? "Your email is confirmed. Thank you!" : result.message })
    );
  }, [token]);

  return (
    <AccountShell
      title="Confirm your email"
      message={message}
      footer={<Link to="/coupons" className={linkCls} style={{ color: PRIMARY }}>Go to your deals</Link>}
    />
  );
}

export function CodeLoginPage() {
  const navigate = useNavigate();
  const [channel, setChannel] = useState("email");
  const [destination, setDestination] = useState("");
  const [sentTo, setSentTo] = useState(null);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  const send = async (e) => {
    e?.preventDefault();
    setBusy(true);
    const result = await sendLoginCode(channel, destination.trim());
    setBusy(false);
    if (result.success) {
      setSentTo(destination.trim());
      setMessage({ type: "success", text: `We sent a 6 digit code to ${destination.trim()}.` });
    } else {
      setMessage({ type: "error", text: result.message });
    }
  };

  const verify = async (e) => {
    e.preventDefault();
    setBusy(true);
    const result = await verifyLoginCode(channel, sentTo, code.trim(), name.trim());
    setBusy(false);
    if (result.success) {
      navigate("/coupons");
    } else {
      setMessage({ type: "error", text: result.message });
      setCode("");
    }
  };

  return (
    <AccountShell
      title="Sign in with a code"
      subtitle="No password needed. New here? This also creates your account."
      message={message}
      footer={<>Prefer your password? <Link to="/login" className={linkCls} style={{ color: PRIMARY }}>Back to sign in</Link></>}
    >
      {!sentTo ? (
        <form className="mt-6 grid gap-4" onSubmit={send}>
          <div role="tablist" aria-label="Send the code by" className="grid grid-cols-2 gap-1 rounded-full bg-[#F1FAF8] p-1">
            {[["email", "Email"], ["phone", "Mobile"]].map(([value, label]) => (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={channel === value}
                onClick={() => { setChannel(value); setDestination(""); setMessage(null); }}
                className={`h-10 rounded-full text-[13.5px] font-semibold transition ${channel === value ? "bg-white text-[#18181B] shadow-sm" : "text-[#6B6A7B]"}`}
              >
                {label}
              </button>
            ))}
          </div>
          {channel === "email" ? (
            <Field label="Email">
              <input type="email" autoComplete="email" placeholder="you@example.com" className={inputCls}
                     value={destination} onChange={(e) => setDestination(e.target.value)} required disabled={busy} />
            </Field>
          ) : (
            <Field label="Mobile number (+91)">
              <input type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="98765 43210" className={inputCls}
                     value={destination} onChange={(e) => setDestination(e.target.value)} required disabled={busy} />
            </Field>
          )}
          <Submit busy={busy} busyText="Sending...">Send code</Submit>
        </form>
      ) : (
        <form className="mt-6 grid gap-4" onSubmit={verify}>
          <Field label="6 digit code">
            <input inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus
                   className={`${inputCls} text-center font-['Poppins'] text-[22px] tracking-[0.4em]`}
                   value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} required disabled={busy} />
          </Field>
          <Field label="Your name (first time only)">
            <input autoComplete="name" maxLength={120} className={inputCls} value={name} onChange={(e) => setName(e.target.value)} disabled={busy} />
          </Field>
          <Submit busy={busy} busyText="Checking...">Sign in</Submit>
          <p className="flex justify-between text-[13px]">
            <button type="button" className={linkCls} style={{ color: PRIMARY }} onClick={() => { setSentTo(null); setCode(""); setMessage(null); }}>
              Use a different {channel === "email" ? "email" : "number"}
            </button>
            <button type="button" className={linkCls} style={{ color: PRIMARY }} onClick={send} disabled={busy}>
              Send a new code
            </button>
          </p>
        </form>
      )}
    </AccountShell>
  );
}

// "Continue with Google", shown only when the app is built with REACT_APP_GOOGLE_CLIENT_ID
export function GoogleSignIn({ onError }) {
  const holder = useRef(null);
  const navigate = useNavigate();
  const reportError = useRef(onError);
  reportError.current = onError;

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID || !holder.current) return;
    renderGoogleButton(holder.current, async (credential) => {
      const result = await loginWithGoogle(credential);
      if (result.success) {
        navigate("/coupons");
      } else {
        reportError.current?.(result.message);
      }
    }).catch(() => reportError.current?.("Google sign in could not load. Use your email instead."));
  }, [navigate]);

  if (!GOOGLE_CLIENT_ID) return null;
  return <div ref={holder} className="flex min-h-[44px] justify-center" />;
}

// reminder at the top of the dashboard until the email is confirmed
export function VerifyEmailBanner() {
  const [state, setState] = useState("idle");
  if (!needsEmailConfirmation()) return null;

  const resend = async () => {
    setState("sending");
    const result = await resendVerificationEmail();
    setState(result.success ? "sent" : "failed");
  };

  return (
    <div role="status" className="border-b border-amber-200 bg-amber-50 px-6 py-2.5 text-center text-[13px] text-amber-900">
      Please confirm your email. We sent you a link.{" "}
      {state === "sent" ? (
        <strong>Sent again, check your inbox.</strong>
      ) : (
        <button type="button" onClick={resend} disabled={state === "sending"} className="font-semibold underline">
          {state === "sending" ? "Sending..." : state === "failed" ? "Try again" : "Send it again"}
        </button>
      )}
    </div>
  );
}
