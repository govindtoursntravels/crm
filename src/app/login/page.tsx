"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
export default function Login() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const [busy, setBusy] = useState(false);
	async function submit(e: React.FormEvent) {
		e.preventDefault();
		setBusy(true);
		setError("");
		const supabase = createClient();
		const { error } = await supabase.auth.signInWithPassword({ email, password });
		if (error) {
			setError(error.message);
			setBusy(false);
			return;
		}
		window.location.href = "/dashboard";
	}
	return <main className="login"><div className="brand">Govind<span>.</span> Tours</div><p className="muted">CRM workspace · Ahmedabad</p><h1>Sign in</h1><form onSubmit={submit}><label>Email</label><input className="field" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="name@company.com" /><label>Password</label><input className="field" type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Your password" />{error && <p className="error">{error}</p>}<button className="btn" disabled={busy}>{busy ? "Signing in…" : "Sign in securely"}</button></form><p className="muted">Access is provided by your CRM administrator.</p></main>;
}