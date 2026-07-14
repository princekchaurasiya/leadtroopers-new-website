import { useEffect, useMemo, useState } from "react";
import { adminLogin, fetchLeads, fetchStats, deleteLead, fetchAdminPosts, createPost, updatePost, deletePost, fetchAdminCaseStudies, createCaseStudy, updateCaseStudy, deleteCaseStudy, api } from "@/lib/api";
import { ADMIN } from "@/constants/testIds";
import { Toaster, toast } from "sonner";
import { Search, Download, LogOut, Trash2, Radio, Plus, Edit2, FileText, Users, Briefcase } from "lucide-react";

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
  const cols = ["created_at","name","email","phone","company","service","budget","source","message","status","id"];
  const escape = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  return [cols.join(","), ...rows.map((r) => cols.map((c) => escape(r[c])).join(","))].join("\n");
}

function LeadsPanel() {
  const [leads, setLeads] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total_leads: 0, today_leads: 0, by_service: [] });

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

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[{ l: "Total Leads", v: stats.total_leads }, { l: "Today", v: stats.today_leads }, { l: "Showing", v: leads.length }].map((s, i) => (
          <div key={i} className="glass rounded-2xl p-5">
            <div className="font-mono-accent text-white/50">{s.l}</div>
            <div className="mt-1 font-display text-4xl font-black text-[#F5A623]">{s.v}</div>
          </div>
        ))}
      </div>
      {stats.by_service && stats.by_service.length > 0 && (
        <div className="mb-6 glass rounded-2xl p-5">
          <div className="font-mono-accent text-white/50 mb-3">Leads by service</div>
          <div className="flex flex-wrap gap-2">
            {stats.by_service.map((s) => (
              <span key={s.service} className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1 text-xs text-white/80">
                {s.service} <span className="font-mono-accent text-[#F5A623]">{s.count}</span>
              </span>
            ))}
          </div>
        </div>
      )}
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
              <tr>{["Date","Name","Email","Phone","Company","Service","Budget","Source",""].map((h) => <th key={h} className="text-left px-4 py-3 whitespace-nowrap">{h}</th>)}</tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={9} className="px-4 py-10 text-center text-white/50">Loading…</td></tr>
              ) : leads.length === 0 ? (
                <tr><td colSpan={9} className="px-4 py-10 text-center text-white/50">No leads yet.</td></tr>
              ) : leads.map((r) => (
                <tr key={r.id} className="border-t border-white/5 hover:bg-white/[0.03]">
                  <td className="px-4 py-3 text-white/70 whitespace-nowrap">{r.created_at?.slice(0,16).replace("T"," ")}</td>
                  <td className="px-4 py-3 font-semibold text-white">{r.name}</td>
                  <td className="px-4 py-3 text-white/80">{r.email}</td>
                  <td className="px-4 py-3 text-white/80">{r.phone}</td>
                  <td className="px-4 py-3 text-white/80">{r.company || "—"}</td>
                  <td className="px-4 py-3 text-white/80">{r.service || "—"}</td>
                  <td className="px-4 py-3 text-white/80">{r.budget || "—"}</td>
                  <td className="px-4 py-3"><span className="font-mono-accent text-white/60">{r.source}</span></td>
                  <td className="px-4 py-3"><button onClick={() => remove(r.id)} className="inline-flex items-center gap-1 text-white/50 hover:text-red-300"><Trash2 className="h-4 w-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

const emptyPost = { title: "", excerpt: "", body_md: "", category: "General", tags: "", author: "Lead Troopers", cover_image: "", published: true };

function BlogPanel() {
  const [posts, setPosts] = useState([]);
  const [editing, setEditing] = useState(null); // null | 'new' | post
  const [form, setForm] = useState(emptyPost);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try { const rows = await fetchAdminPosts(); setPosts(rows); } catch { toast.error("Failed to load posts"); }
  };
  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(emptyPost); setEditing("new"); };
  const openEdit = (p) => {
    setForm({ ...p, tags: Array.isArray(p.tags) ? p.tags.join(", ") : "" });
    setEditing(p);
  };
  const close = () => { setEditing(null); setForm(emptyPost); };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      title: form.title,
      excerpt: form.excerpt,
      body_md: form.body_md,
      category: form.category || "General",
      tags: (form.tags || "").split(",").map((t) => t.trim()).filter(Boolean),
      author: form.author || "Lead Troopers",
      cover_image: form.cover_image || "",
      published: !!form.published,
    };
    try {
      if (editing === "new") { await createPost(payload); toast.success("Post created"); }
      else { await updatePost(editing.id, payload); toast.success("Post updated"); }
      close(); load();
    } catch { toast.error("Save failed"); }
    finally { setSaving(false); }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.title}"?`)) return;
    try { await deletePost(p.id); toast.success("Post deleted"); load(); } catch { toast.error("Delete failed"); }
  };

  if (editing) {
    return (
      <form onSubmit={save} className="glass-strong rounded-2xl p-6 md:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-mono-accent text-[#F5A623]">Journal</div>
            <div className="font-display text-2xl font-black">{editing === "new" ? "New Article" : "Edit Article"}</div>
          </div>
          <button type="button" onClick={close} className="text-sm text-white/70 hover:text-white">← Back to list</button>
        </div>
        {[
          ["title","Title","text"], ["excerpt","Excerpt","text"], ["category","Category","text"],
          ["tags","Tags (comma-separated)","text"], ["author","Author","text"], ["cover_image","Cover image URL","url"],
        ].map(([k, l, t]) => (
          <label key={k} className="block">
            <span className="font-mono-accent text-white/60">{l}</span>
            <input type={t} value={form[k] || ""} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="mt-2 w-full rounded-lg bg-[#0A1628] border border-white/15 focus:border-[#F5A623] focus:outline-none px-4 py-3 text-white" />
          </label>
        ))}
        <label className="block">
          <span className="font-mono-accent text-white/60">Body (Markdown)</span>
          <textarea rows={16} value={form.body_md} onChange={(e) => setForm({ ...form, body_md: e.target.value })} className="mt-2 w-full rounded-lg bg-[#0A1628] border border-white/15 focus:border-[#F5A623] focus:outline-none px-4 py-3 text-white font-mono text-sm" />
        </label>
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} className="accent-[#F5A623]" />
          <span className="text-sm text-white/80">Published</span>
        </label>
        <div className="flex gap-3">
          <button disabled={saving} type="submit" className="inline-flex items-center gap-2 rounded-full bg-[#F5A623] px-6 py-3 text-sm font-semibold text-[#0A1628] hover:bg-[#FFB800] disabled:opacity-70">{saving ? "Saving…" : "Save Article"}</button>
          <button type="button" onClick={close} className="rounded-full border border-white/15 px-6 py-3 text-sm text-white/80 hover:border-white/40">Cancel</button>
        </div>
      </form>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="font-mono-accent text-white/50">Total posts</div>
          <div className="font-display text-4xl font-black text-[#F5A623]">{posts.length}</div>
        </div>
        <button data-testid="admin-blog-new" onClick={openNew} className="inline-flex items-center gap-2 rounded-full bg-[#F5A623] px-5 py-2.5 text-sm font-semibold text-[#0A1628] hover:bg-[#FFB800]"><Plus className="h-4 w-4" /> New Article</button>
      </div>
      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-white/60 font-mono-accent">
              <tr>{["Title","Category","Tags","Read","Status","Updated",""].map((h) => <th key={h} className="text-left px-4 py-3 whitespace-nowrap">{h}</th>)}</tr>
            </thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p.id} className="border-t border-white/5 hover:bg-white/[0.03]">
                  <td className="px-4 py-3 font-semibold text-white max-w-md truncate">{p.title}</td>
                  <td className="px-4 py-3 text-white/80">{p.category}</td>
                  <td className="px-4 py-3 text-white/70 text-xs">{(p.tags || []).join(", ")}</td>
                  <td className="px-4 py-3 text-white/70">{p.reading_time_min} min</td>
                  <td className="px-4 py-3"><span className={`font-mono-accent ${p.published ? "text-[#00D4AA]" : "text-white/50"}`}>{p.published ? "PUBLISHED" : "DRAFT"}</span></td>
                  <td className="px-4 py-3 text-white/70 whitespace-nowrap">{(p.updated_at || "").slice(0,10)}</td>
                  <td className="px-4 py-3 flex gap-2">
                    <button onClick={() => openEdit(p)} className="text-white/70 hover:text-[#F5A623]"><Edit2 className="h-4 w-4" /></button>
                    <button onClick={() => remove(p)} className="text-white/50 hover:text-red-300"><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function CaseStudiesPanel() {
  const [cases, setCases] = useState([]);
  const [editing, setEditing] = useState(null); // null | 'new' | case
  const [jsonText, setJsonText] = useState("");
  const [slugInput, setSlugInput] = useState("");
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try { const rows = await fetchAdminCaseStudies(); setCases(rows); }
    catch { toast.error("Failed to load case studies"); }
  };
  useEffect(() => { load(); }, []);

  const template = {
    slug: "new-client-slug",
    client: "Client Name",
    industry: "Industry",
    hero_image: "https://images.unsplash.com/photo-...",
    headline: "Key headline stat · Second stat",
    kpis: [{ v: 100, s: "%", l: "Metric label" }],
    challenge: "What problem the client faced…",
    strategy: [["01", "Step title", "Step description"]],
    results: "The outcome…",
    testimonial: { q: "Quote from client.", n: "Name, Role" },
    contact: { address: "City", phone: "+91 …", hours: "24/7" },
    tests: null,
    extra_reviews: null,
  };

  const openNew = () => {
    setJsonText(JSON.stringify(template, null, 2));
    setSlugInput("");
    setEditing("new");
  };
  const openEdit = (c) => {
    // strip infra fields for cleaner editing
    const { _id, id, order, created_at, updated_at, ...clean } = c;
    setJsonText(JSON.stringify(clean, null, 2));
    setSlugInput(c.slug);
    setEditing(c);
  };
  const close = () => { setEditing(null); setJsonText(""); setSlugInput(""); };

  const save = async (e) => {
    e.preventDefault();
    let payload;
    try { payload = JSON.parse(jsonText); }
    catch (err) { toast.error("Invalid JSON: " + err.message); return; }
    if (!payload.slug || !payload.client || !payload.industry) {
      toast.error("slug, client and industry are required");
      return;
    }
    setSaving(true);
    try {
      if (editing === "new") { await createCaseStudy(payload); toast.success("Case study created"); }
      else { await updateCaseStudy(slugInput, payload); toast.success("Case study updated"); }
      close(); load();
    } catch (err) {
      const msg = err?.response?.data?.detail || "Save failed";
      toast.error(msg);
    } finally { setSaving(false); }
  };

  const remove = async (c) => {
    if (!window.confirm(`Delete "${c.client}"?`)) return;
    try { await deleteCaseStudy(c.slug); toast.success("Case study deleted"); load(); }
    catch { toast.error("Delete failed"); }
  };

  if (editing) {
    return (
      <form onSubmit={save} className="glass-strong rounded-2xl p-6 md:p-8 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="font-mono-accent text-[#F5A623]">Case Studies</div>
            <div className="font-display text-2xl font-black">{editing === "new" ? "New Case Study" : `Edit · ${editing.client}`}</div>
          </div>
          <button type="button" onClick={close} className="text-sm text-white/70 hover:text-white">← Back to list</button>
        </div>
        <div className="rounded-lg bg-[#0A1628]/60 border border-white/10 p-4 text-xs text-white/60 leading-relaxed">
          Edit as JSON. Required: <b className="text-white/80">slug</b>, <b className="text-white/80">client</b>, <b className="text-white/80">industry</b>. Nested shapes: <code>kpis:[{`{v,s,l}`}]</code>, <code>strategy:[[n,t,d]]</code>, <code>testimonial:{`{q,n}`}</code>, <code>contact:{`{address,phone,hours}`}</code>. Set <code>tests</code> or <code>extra_reviews</code> to <code>null</code> if not applicable.
        </div>
        <label className="block">
          <span className="font-mono-accent text-white/60">Case Study JSON</span>
          <textarea data-testid="admin-case-json" rows={22} value={jsonText} onChange={(e) => setJsonText(e.target.value)} className="mt-2 w-full rounded-lg bg-[#0A1628] border border-white/15 focus:border-[#F5A623] focus:outline-none px-4 py-3 text-white font-mono text-xs" />
        </label>
        <div className="flex gap-3">
          <button data-testid="admin-case-save" disabled={saving} type="submit" className="inline-flex items-center gap-2 rounded-full bg-[#F5A623] px-6 py-3 text-sm font-semibold text-[#0A1628] hover:bg-[#FFB800] disabled:opacity-70">{saving ? "Saving…" : "Save Case Study"}</button>
          <button type="button" onClick={close} className="rounded-full border border-white/15 px-6 py-3 text-sm text-white/80 hover:border-white/40">Cancel</button>
        </div>
      </form>
    );
  }

  return (
    <>
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="font-mono-accent text-white/50">Total case studies</div>
          <div className="font-display text-4xl font-black text-[#F5A623]">{cases.length}</div>
        </div>
        <button data-testid="admin-case-new" onClick={openNew} className="inline-flex items-center gap-2 rounded-full bg-[#F5A623] px-5 py-2.5 text-sm font-semibold text-[#0A1628] hover:bg-[#FFB800]"><Plus className="h-4 w-4" /> New Case Study</button>
      </div>
      <div data-testid="admin-case-table" className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-white/5 text-white/60 font-mono-accent">
              <tr>{["Client","Industry","Slug","Updated",""].map((h) => <th key={h} className="text-left px-4 py-3 whitespace-nowrap">{h}</th>)}</tr>
            </thead>
            <tbody>
              {cases.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-white/50">No case studies yet.</td></tr>
              ) : cases.map((c) => (
                <tr key={c.slug} className="border-t border-white/5 hover:bg-white/[0.03]">
                  <td className="px-4 py-3 font-semibold text-white">{c.client}</td>
                  <td className="px-4 py-3 text-white/80">{c.industry}</td>
                  <td className="px-4 py-3 text-white/60 text-xs font-mono">{c.slug}</td>
                  <td className="px-4 py-3 text-white/70 whitespace-nowrap">{(c.updated_at || "").slice(0,10)}</td>
                  <td className="px-4 py-3 flex gap-2">
                    <button data-testid={`admin-case-edit-${c.slug}`} onClick={() => openEdit(c)} className="text-white/70 hover:text-[#F5A623]"><Edit2 className="h-4 w-4" /></button>
                    <button data-testid={`admin-case-delete-${c.slug}`} onClick={() => remove(c)} className="text-white/50 hover:text-red-300"><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

function Dashboard({ onLogout }) {
  const [tab, setTab] = useState("leads");
  return (
    <div data-testid={ADMIN.dashboard} className="min-h-screen">
      <header className="border-b border-white/10 bg-[#0A1628]/80 backdrop-blur-xl sticky top-0 z-10">
        <div className="mx-auto max-w-[1500px] px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="h-8 w-8 rounded-md bg-[#F5A623] text-[#0A1628] flex items-center justify-center"><Radio className="h-4 w-4" /></span>
            <div>
              <div className="font-display font-black">Lead Troopers · Command</div>
              <div className="font-mono-accent text-white/50 text-[10px]">Deck v3 · Leads + Journal + Cases</div>
            </div>
          </div>
          <button data-testid={ADMIN.logout} onClick={onLogout} className="inline-flex items-center gap-2 text-sm text-white/80 hover:text-white"><LogOut className="h-4 w-4" /> Log out</button>
        </div>
      </header>

      <main className="mx-auto max-w-[1500px] px-6 py-8">
        <div className="mb-6 inline-flex rounded-full border border-white/10 p-1 bg-[#0f1d34]">
          {[["leads", "Leads", Users], ["blog", "Journal", FileText], ["cases", "Case Studies", Briefcase]].map(([k, l, Ic]) => (
            <button key={k} data-testid={`admin-tab-${k}`} onClick={() => setTab(k)} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm ${tab === k ? "bg-[#F5A623] text-[#0A1628]" : "text-white/80 hover:text-white"}`}>
              <Ic className="h-4 w-4" /> {l}
            </button>
          ))}
        </div>
        {tab === "leads" ? <LeadsPanel /> : tab === "blog" ? <BlogPanel /> : <CaseStudiesPanel />}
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
