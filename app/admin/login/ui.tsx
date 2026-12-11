"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "../../../lib/supabase/client";

export function AdminLogin({ notice }: { notice?: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const { error: authError } = await createSupabaseBrowserClient().auth.signInWithPassword({ email, password });
    setBusy(false);
    if (authError) { setError("Sign in failed. Check your credentials and try again."); return; }
    router.replace("/admin"); router.refresh();
  }
  return <main className="admin-shell"><form className="admin-panel" onSubmit={submit}><p className="admin-eyebrow">BEYOND THE ORBIT · SECURE ACCESS</p><h1>Admin <em>Login</em></h1>{notice && <p role="status" className="admin-login-notice">{notice}</p>}<label>Email<input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>{error && <p role="alert" className="admin-error">{error}</p>}<button disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button><a href="/">Return to portfolio</a></form></main>;
}
