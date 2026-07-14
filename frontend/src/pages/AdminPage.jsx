import { useEffect, useMemo, useState } from "react";
import { adminLogin, fetchLeads, fetchStats, deleteLead, api } from "@/lib/api";
import { ADMIN } from "@/constants/testIds";
import { Toaster, toast } from "sonner";
import { Search, Download, LogOut, Trash2, Radio } from "lucide-react";

function Login({ onLogin }) {
  const [email, setEmail] = useState("admin@leadtroopers.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { access_token } = await adminLogin(email, password);
      localStorage.setItem("lt_admin_token", access_token);
      onLogin();
    } catch { toast.error("Invalid email or password"); }
    finally { setLoading(false); }
  };
  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <form data-testid={ADMIN.loginForm} onSubmit={submit} className="w-full max-w-md glass-strong rounded-2xl p-8">
        <div className="flex items-center gap-2 mb-2"><span className="h-8 w-8 rounded-md bg-[#F5A623] text-[#0A1628] flex items-center justify-center"><Radio className="h-4 w-4" /></span><div className="font-display text-xl font-black">Lead Troopers · Command</div></div>
        <div className="font-mono-accent text-white/50">Restricted Access</div>
        <label className="block mt-6"><span className="font-mono-accent text-white/60">Email</span>
          <input data-testid={ADMIN.loginEmail} type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 w-full rounded-lg bg-[#0A1628] border border-white/15 focus:border-[#F5A623] focus:outline-none px-4 py-3 text-white" />
        </label>
        <label className="block mt-4"><span className="font-mono-accent text-white/60">Password</span>
          <input data-testid={ADMIN.loginPassword} type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 w-full rounded-lg bg-[#0A1628] border border-white/15 focus:border-[#F5A623] focus:outline-none px-4 py-3 text-white" />
        </label>
        <button data-testid={ADMIN.loginSubmit} disabled={loading} className="mt-6 w-full inline-flex items-center justify-center rounded-full bg-[#F5A623] px-5 py-3 text-sm font-semibold text-[#0A1628] hover:bg-[#FFB800] disabled:opacity-70">{loading ? "Authorizing…" : "Login"}</button>
      </form>
    </div>
  );
}

function toCSV(rows) {
  const cols = ["created_at","name","email","phone","company","budget","source","message","status","id"];
  const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [cols.join(","), ...rows.map((r) => cols.map((c) => escape(r[c])).join(","))].join("\n");
}

function Dashboard({ onLogout }) {
  const [leads, setLeads] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total_leads: 0, today_leads: 0 });

  const load = async (query = "") => {
    setLoading(true);
    try {
      const [rows, s] = await Promise.all([fetchLeads(query), fetchStats()]);
      setLeads(rows); setStats(s);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);
  useEffect(() => { const id = setTimeout(() => load(q), 250); return () => clearTimeout(id); }, [q]);

  const exportCsv = () => {
    const blob = new Blob([toCSV(leads)], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `lead-troopers-leads-${new Date().toISOString().slice(0,10)}.csv`;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };

  const remove = async (id) => { await deleteLead(id); toast.success("Lead deleted"); load(q); };

  const filteredCount = useMemo(() => leads.length, [leads]);

  return (
    <div data-testid={ADMIN.dashboard} className="min-h-screen">
      <header className="border-b border-white/10 bg-[#0A1628]/80 backdrop-blur-xl sticky top-0 z-10">
        <div className="mx-auto max-w-[1500px] px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="h-8 w-8 rounded-md bg-[#F5A623] text-[#0A1628] flex items-center justify-center"><Radio className="h-4 w-4" /></span>
            <div>
              <div className="font-display font-black">Lead Troopers · Command</div>
              <div className="font-mono-accent text-white/50 text-[10px]">Deck v1</div>
            </div>
          </div>
          <button data-testid={ADMIN.logout} onClick={onLogout} className="inline-flex items-center gap-2 text-sm text-white/80 hover:text-white"><LogOut className="h-4 w-4" /> Log out</button>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-6 py-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[{ l: "Total Leads", v: stats.total_leads }, { l: "Today", v: stats.today_leads }, { l: "Showing", v: filteredCount }].map((s, i) => (
            <div key={i} className="glass rounded-2xl p-5">
              <div className="font-mono-accent text-white/50">{s.l}</div>
              <div className="mt-1 font-display text-4xl font-black text-[#F5A623]">{s.v}</div>
            </div>
          ))}
        </div>

        <div className="glass-strong rounded-2xl p-4 md:p-5 mb-4 flex flex-col md:flex-row items-stretch md:items-center gap-3 md:gap-4">
          <label className="flex-1 flex items-center gap-2 rounded-lg bg-[#0A1628] border border-white/10 px-3 py-2">
            <Search className="h-4 w-4 text-white/50" />
            <input data-testid={ADMIN.search} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, email, phone, company…" className="flex-1 bg-transparent focus:outline-none text-sm text-white placeholder:text-white/40" />
          </label>
          <button data-testid={ADMIN.exportCsv} onClick={exportCsv} className="inline-flex items-center justify-center gap-2 rounded-full bg-[#F5A623] px-5 py-2.5 text-sm font-semibold text-[#0A1628] hover:bg-[#FFB800]"><Download className="h-4 w-4" /> Export CSV</button>
        </div>

        <div data-testid={ADMIN.leadsTable} className="glass rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-white/5 text-white/60 font-mono-accent">
                <tr>{["Date","Name","Email","Phone","Company","Budget","Source",""].map((h) => <th key={h} className="text-left px-4 py-3 whitespace-nowrap">{h}</th>)}</tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={8} className="px-4 py-10 text-center text-white/50">Loading…</td></tr>
                ) : leads.length === 0 ? (
                  <tr><td colSpan={8} className="px-4 py-10 text-center text-white/50">No leads yet. Once the contact form is submitted they'll appear here.</td></tr>
                ) : leads.map((r) => (
                  <tr key={r.id} className="border-t border-white/5 hover:bg-white/[0.03]">
                    <td className="px-4 py-3 text-white/70 whitespace-nowrap">{r.created_at?.slice(0,16).replace("T"," ")}</td>
                    <td className="px-4 py-3 font-semibold text-white">{r.name}</td>
                    <td className="px-4 py-3 text-white/80">{r.email}</td>
                    <td className="px-4 py-3 text-white/80">{r.phone}</td>
                    <td className="px-4 py-3 text-white/80">{r.company || "—"}</td>
                    <td className="px-4 py-3 text-white/80">{r.budget || "—"}</td>
                    <td className="px-4 py-3"><span className="font-mono-accent text-white/60">{r.source}</span></td>
                    <td className="px-4 py-3"><button onClick={() => remove(r.id)} className="inline-flex items-center gap-1 text-white/50 hover:text-red-300"><Trash2 className="h-4 w-4" /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function AdminPage() {
  const [authed, setAuthed] = useState(!!localStorage.getItem("lt_admin_token"));

  useEffect(() => {
    if (!authed) return;
    api.get("/admin/me").catch(() => { localStorage.removeItem("lt_admin_token"); setAuthed(false); });
  }, [authed]);

  const logout = () => { localStorage.removeItem("lt_admin_token"); setAuthed(false); };

  return (
    <div className="pt-20 lg:pt-24 min-h-screen bg-[#0A1628]">
      <Toaster theme="dark" richColors position="top-right" />
      {authed ? <Dashboard onLogout={logout} /> : <Login onLogin={() => setAuthed(true)} />}
    </div>
  );
}
