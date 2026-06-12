import { useState, useEffect, useRef } from "react";

// ── Palette & tokens ──────────────────────────────────────────────
const C = {
  bg:        "#0F1012",
  surface:   "#17191C",
  surfaceHi: "#1E2124",
  border:    "#2A2D32",
  borderHi:  "#3D4147",
  indigo:    "#00C9A7",
  purple:    "#7C6AF7",
  cyan:      "#38BDF8",
  emerald:   "#4ADE80",
  pink:      "#F472B6",
  orange:    "#FB923C",
  amber:     "#FBBF24",
  text:      "#EDEEF0",
  muted:     "#7A7F8A",
  dim:       "#3A3E46",
};

const colColors = {
  "Backlog":     { dot:"#3A3E46", bg:"rgba(58,62,70,0.18)" },
  "To Do":       { dot:C.indigo,  bg:"rgba(0,201,167,0.10)" },
  "In Progress": { dot:C.amber,   bg:"rgba(251,191,36,0.10)" },
  "Review":      { dot:C.purple,  bg:"rgba(124,106,247,0.10)" },
  "Testing":     { dot:C.cyan,    bg:"rgba(56,189,248,0.10)" },
  "Done":        { dot:C.emerald, bg:"rgba(74,222,128,0.10)" },
};

const priorityMeta = {
  Critical:{ color:C.pink,    bg:"rgba(244,114,182,0.13)", icon:"🔴" },
  High:    { color:C.orange,  bg:"rgba(251,146,60,0.13)",  icon:"🟠" },
  Medium:  { color:C.amber,   bg:"rgba(251,191,36,0.13)",  icon:"🟡" },
  Low:     { color:C.emerald, bg:"rgba(74,222,128,0.13)",  icon:"🟢" },
};

// ── Seed data ─────────────────────────────────────────────────────
const MEMBERS = [
  { id:1, name:"Aria Chen",    avatar:"AC", role:"PM",           color:"#00C9A7" },
  { id:2, name:"Jordan Miles", avatar:"JM", role:"Developer",    color:"#7C6AF7" },
  { id:3, name:"Sam Rivera",   avatar:"SR", role:"Designer",     color:"#38BDF8" },
  { id:4, name:"Taylor Knox",  avatar:"TK", role:"QA Engineer",  color:"#4ADE80" },
  { id:5, name:"Morgan Bell",  avatar:"MB", role:"DevOps",       color:"#FB923C" },
];

const INIT_COLS = [
  { id:"backlog",     title:"Backlog",     tasks:[] },
  { id:"todo",        title:"To Do",       tasks:[] },
  { id:"inprogress",  title:"In Progress", tasks:[] },
  { id:"review",      title:"Review",      tasks:[] },
  { id:"testing",     title:"Testing",     tasks:[] },
  { id:"done",        title:"Done",        tasks:[] },
];

const SEED_TASKS = [
  { id:"t1", colId:"inprogress", title:"Redesign onboarding flow",       priority:"High",     assignee:1, tags:["UX","Design"],   due:"Jun 15", progress:65, comments:4, subtasks:[{t:"Wireframes",d:true},{t:"Prototype",d:true},{t:"Handoff",d:false}] },
  { id:"t2", colId:"inprogress", title:"Implement JWT refresh tokens",    priority:"Critical", assignee:2, tags:["Backend","Auth"], due:"Jun 12", progress:40, comments:7, subtasks:[{t:"Research",d:true},{t:"Implementation",d:false},{t:"Tests",d:false}] },
  { id:"t3", colId:"todo",       title:"Build analytics dashboard",       priority:"Medium",   assignee:3, tags:["Frontend"],       due:"Jun 20", progress:0,  comments:2, subtasks:[{t:"Charts",d:false},{t:"Filters",d:false}] },
  { id:"t4", colId:"review",     title:"Write API documentation",         priority:"Low",      assignee:4, tags:["Docs"],           due:"Jun 18", progress:85, comments:1, subtasks:[{t:"Endpoints",d:true},{t:"Examples",d:true},{t:"Review",d:false}] },
  { id:"t5", colId:"backlog",    title:"Mobile push notifications",       priority:"Medium",   assignee:5, tags:["Mobile"],         due:"Jul 1",  progress:0,  comments:0, subtasks:[] },
  { id:"t6", colId:"todo",       title:"Performance audit & optimization",priority:"High",     assignee:2, tags:["Perf"],           due:"Jun 25", progress:10, comments:3, subtasks:[{t:"Lighthouse audit",d:true},{t:"Bundle analysis",d:false}] },
  { id:"t7", colId:"testing",    title:"E2E test suite for checkout",     priority:"High",     assignee:4, tags:["QA","Testing"],   due:"Jun 14", progress:70, comments:5, subtasks:[{t:"Test cases",d:true},{t:"Automation",d:true},{t:"CI integration",d:false}] },
  { id:"t8", colId:"done",       title:"Migrate to PostgreSQL 16",        priority:"Medium",   assignee:5, tags:["Infra","DB"],     due:"Jun 8",  progress:100,comments:6, subtasks:[{t:"Schema migration",d:true},{t:"Data migration",d:true},{t:"Verification",d:true}] },
  { id:"t9", colId:"backlog",    title:"AI-powered task suggestions",     priority:"Low",      assignee:1, tags:["AI","Feature"],   due:"Jul 15", progress:0,  comments:1, subtasks:[] },
  { id:"t10",colId:"inprogress", title:"Dark mode polish pass",          priority:"Low",      assignee:3, tags:["UI"],             due:"Jun 16", progress:50, comments:2, subtasks:[{t:"Colors",d:true},{t:"Icons",d:false}] },
];

const PROJECTS = [
  { id:"p1", name:"TaskFlow Pro",     emoji:"🚀", color:"#00C9A7", progress:68, members:[1,2,3,4,5], status:"Active"   },
  { id:"p2", name:"Mobile App v2",    emoji:"📱", color:"#7C6AF7", progress:34, members:[1,3,5],     status:"Active"   },
  { id:"p3", name:"Data Pipeline",    emoji:"🔬", color:"#38BDF8", progress:91, members:[2,4,5],     status:"Review"   },
  { id:"p4", name:"Design System",    emoji:"🎨", color:"#F472B6", progress:55, members:[1,3],       status:"Active"   },
];

const ACTIVITIES = [
  { id:1, user:2, action:"moved",    target:"JWT refresh tokens", to:"In Progress", time:"2m ago" },
  { id:2, user:3, action:"commented on", target:"Onboarding flow redesign", to:"", time:"15m ago" },
  { id:3, user:4, action:"completed", target:"API documentation",  to:"",            time:"1h ago"  },
  { id:4, user:1, action:"created",  target:"AI task suggestions", to:"Backlog",     time:"3h ago"  },
  { id:5, user:5, action:"deployed", target:"PostgreSQL migration", to:"Production", time:"5h ago"  },
];

const NOTIFICATIONS = [
  { id:1, type:"assign",  text:"Aria assigned you to Onboarding redesign", time:"5m",  read:false },
  { id:2, type:"comment", text:"Jordan commented on JWT refresh tokens",   time:"20m", read:false },
  { id:3, type:"due",     text:"E2E test suite is due tomorrow",           time:"1h",  read:false },
  { id:4, type:"mention", text:"Sam mentioned you in Design System",       time:"3h",  read:true  },
];

// ── Helpers ───────────────────────────────────────────────────────
const member = id => MEMBERS.find(m => m.id === id) || MEMBERS[0];
const Avatar = ({ id, size=28 }) => {
  const m = member(id);
  return (
    <div style={{
      width:size, height:size, borderRadius:"50%",
      background:`linear-gradient(135deg,${m.color}CC,${m.color}55)`,
      border:`2px solid ${m.color}66`,
      display:"flex", alignItems:"center", justifyContent:"center",
      fontSize:size*0.35, fontWeight:700, color:"#fff", flexShrink:0,
      fontFamily:"'JetBrains Mono',monospace", letterSpacing:"-0.5px"
    }}>{m.avatar}</div>
  );
};

const Tag = ({ label }) => (
  <span style={{
    fontSize:10, padding:"2px 7px", borderRadius:99,
    background:"rgba(0,201,167,0.12)", color:C.indigo,
    border:"1px solid rgba(0,201,167,0.25)", fontWeight:600,
    fontFamily:"'JetBrains Mono',monospace", letterSpacing:"0.3px"
  }}>{label}</span>
);

const PriorityBadge = ({ p }) => {
  const m = priorityMeta[p] || priorityMeta.Medium;
  return (
    <span style={{
      fontSize:9, padding:"2px 6px", borderRadius:99,
      background:m.bg, color:m.color, fontWeight:700,
      border:`1px solid ${m.color}44`, letterSpacing:"0.5px",
      fontFamily:"'JetBrains Mono',monospace"
    }}>{p.toUpperCase()}</span>
  );
};

const ProgressBar = ({ pct, color=C.indigo, height=3 }) => (
  <div style={{ background:"rgba(255,255,255,0.06)", borderRadius:99, height, overflow:"hidden" }}>
    <div style={{
      width:`${pct}%`, height:"100%", borderRadius:99,
      background:`linear-gradient(90deg,${color},${color}AA)`,
      transition:"width 0.6s cubic-bezier(0.34,1.56,0.64,1)"
    }}/>
  </div>
);

function useAnimatedNumber(target, duration=1200) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = null, from = 0;
    const step = ts => {
      if (!start) start = ts;
      const p = Math.min((ts - start) / duration, 1);
      setVal(Math.floor(from + (target - from) * p));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target]);
  return val;
}

// ── Global styles ─────────────────────────────────────────────────
const GLOBAL_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Inter:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:${C.bg};color:${C.text};font-family:'Inter',sans-serif}
  ::-webkit-scrollbar{width:5px;height:5px}
  ::-webkit-scrollbar-track{background:transparent}
  ::-webkit-scrollbar-thumb{background:${C.border};border-radius:99px}
  ::-webkit-scrollbar-thumb:hover{background:${C.borderHi}}
  .btn-primary{
    background:linear-gradient(135deg,${C.indigo},${C.purple});
    color:#0F1012;border:none;border-radius:6px;
    padding:10px 20px;font-weight:600;cursor:pointer;
    font-family:'Inter',sans-serif;font-size:13px;
    transition:all 0.2s;box-shadow:0 4px 20px rgba(0,201,167,0.3);
  }
  .btn-primary:hover{transform:translateY(-1px);box-shadow:0 6px 28px rgba(0,201,167,0.45)}
  .btn-ghost{
    background:transparent;color:${C.muted};border:1px solid ${C.border};
    border-radius:6px;padding:9px 16px;font-weight:500;cursor:pointer;
    font-family:'Inter',sans-serif;font-size:13px;transition:all 0.2s;
  }
  .btn-ghost:hover{background:${C.surfaceHi};color:${C.text};border-color:${C.borderHi}}
  .card{
    background:${C.surface};border:1px solid ${C.border};border-radius:8px;
    transition:border-color 0.2s;
  }
  .card:hover{border-color:${C.borderHi}}
  @keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
  @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.4}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes glow{0%,100%{box-shadow:0 0 20px rgba(0,201,167,0.25)}50%{box-shadow:0 0 40px rgba(0,201,167,0.5)}}
  .fade-up{animation:fadeUp 0.4s ease forwards}
  .dot-pulse{animation:pulse 2s infinite}
`;

// ── Sidebar ───────────────────────────────────────────────────────
const NAV_ITEMS = [
  { id:"dashboard", icon:"◉", label:"Dashboard" },
  { id:"projects",  icon:"⬡", label:"Projects"  },
  { id:"board",     icon:"⊞",  label:"Board"     },
  { id:"calendar",  icon:"◫",  label:"Calendar"  },
  { id:"analytics", icon:"◈",  label:"Analytics" },
  { id:"team",      icon:"⊕",  label:"Team"      },
];

function Sidebar({ active, setActive, notifCount }) {
  return (
    <aside style={{
      width:64, background:C.surface, borderRight:`1px solid ${C.border}`,
      display:"flex", flexDirection:"column", alignItems:"center",
      padding:"16px 0", gap:4, flexShrink:0, position:"relative", zIndex:10
    }}>
      {/* Logo */}
      <div style={{
        width:40, height:40, borderRadius:6, marginBottom:16,
        background:"linear-gradient(135deg,#00C9A7,#7C6AF7)",
        display:"flex", alignItems:"center", justifyContent:"center",
        fontSize:18, boxShadow:"0 4px 20px rgba(91,110,245,0.5)",
        animation:"glow 3s ease-in-out infinite"
      }}>⚡</div>

      {NAV_ITEMS.map(n => (
        <button key={n.id} onClick={() => setActive(n.id)} title={n.label} style={{
          width:44, height:44, borderRadius:6, border:"none",
          background: active===n.id ? "linear-gradient(135deg,rgba(91,110,245,0.25),rgba(139,92,246,0.15))" : "transparent",
          color: active===n.id ? C.indigo : C.dim,
          cursor:"pointer", fontSize:18, display:"flex", alignItems:"center",
          justifyContent:"center", transition:"all 0.2s", position:"relative",
          boxShadow: active===n.id ? "inset 0 0 0 1px rgba(91,110,245,0.4)" : "none"
        }}>
          {n.icon}
          {n.id==="dashboard" && notifCount>0 && (
            <span style={{
              position:"absolute", top:6, right:6, width:8, height:8,
              borderRadius:"50%", background:C.pink,
              border:`2px solid ${C.surface}`
            }}/>
          )}
        </button>
      ))}

      <div style={{ flex:1 }}/>
      <Avatar id={1} size={36}/>
    </aside>
  );
}

// ── Topbar ────────────────────────────────────────────────────────
function Topbar({ title, subtitle, notifCount, setActive, view, setView }) {
  const [search, setSearch] = useState("");
  const [showNotif, setShowNotif] = useState(false);

  return (
    <div style={{
      height:60, background:C.surface, borderBottom:`1px solid ${C.border}`,
      display:"flex", alignItems:"center", padding:"0 24px", gap:16, flexShrink:0
    }}>
      <div style={{ flex:1 }}>
        <div style={{ fontSize:15, fontWeight:700, fontFamily:"'Space Grotesk',sans-serif", color:C.text }}>{title}</div>
        {subtitle && <div style={{ fontSize:11, color:C.muted, marginTop:1 }}>{subtitle}</div>}
      </div>

      {/* View toggle for board */}
      {view !== undefined && (
        <div style={{ display:"flex", gap:4, background:C.bg, borderRadius:5, padding:3 }}>
          {["Board","List"].map(v => (
            <button key={v} onClick={() => setView(v)} style={{
              padding:"5px 14px", borderRadius:8, border:"none", cursor:"pointer",
              background: view===v ? C.surfaceHi : "transparent",
              color: view===v ? C.text : C.muted,
              fontSize:12, fontWeight:600, transition:"all 0.15s",
              boxShadow: view===v ? `0 0 0 1px ${C.border}` : "none"
            }}>{v}</button>
          ))}
        </div>
      )}

      {/* Search */}
      <div style={{ position:"relative" }}>
        <input value={search} onChange={e=>setSearch(e.target.value)}
          placeholder="Search tasks, projects…"
          style={{
            background:C.bg, border:`1px solid ${C.border}`, borderRadius:5,
            padding:"7px 14px 7px 34px", color:C.text, fontSize:13,
            outline:"none", width:220, fontFamily:"'Inter',sans-serif",
            transition:"border-color 0.2s"
          }}
          onFocus={e=>e.target.style.borderColor=C.indigo}
          onBlur={e=>e.target.style.borderColor=C.border}
        />
        <span style={{ position:"absolute", left:11, top:"50%", transform:"translateY(-50%)", fontSize:14, color:C.muted }}>⌕</span>
      </div>

      {/* Notif bell */}
      <div style={{ position:"relative" }}>
        <button onClick={() => { setShowNotif(!showNotif); setActive("dashboard"); }} style={{
          width:38, height:38, borderRadius:5, border:`1px solid ${C.border}`,
          background:C.bg, cursor:"pointer", color:C.muted, fontSize:16,
          display:"flex", alignItems:"center", justifyContent:"center", transition:"all 0.2s"
        }}>🔔
          {notifCount > 0 && (
            <span style={{
              position:"absolute", top:-4, right:-4, background:C.pink,
              color:"#fff", borderRadius:99, fontSize:9, fontWeight:700,
              padding:"1px 5px", border:`2px solid ${C.surface}`
            }}>{notifCount}</span>
          )}
        </button>

        {showNotif && (
          <div style={{
            position:"absolute", right:0, top:46, width:320, zIndex:100,
            background:C.surfaceHi, border:`1px solid ${C.border}`, borderRadius:8,
            boxShadow:"0 20px 60px rgba(0,0,0,0.6)", overflow:"hidden"
          }}>
            <div style={{ padding:"14px 18px", borderBottom:`1px solid ${C.border}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <span style={{ fontWeight:700, fontFamily:"'Space Grotesk',sans-serif", fontSize:14 }}>Notifications</span>
              <span style={{ fontSize:11, color:C.indigo, cursor:"pointer", fontWeight:600 }}>Mark all read</span>
            </div>
            {NOTIFICATIONS.map(n => (
              <div key={n.id} style={{
                padding:"12px 18px", borderBottom:`1px solid ${C.border}`,
                background: n.read ? "transparent" : "rgba(91,110,245,0.06)",
                display:"flex", gap:10, alignItems:"flex-start"
              }}>
                <span style={{ fontSize:18, flexShrink:0 }}>
                  {n.type==="assign"?"👤":n.type==="comment"?"💬":n.type==="due"?"⏰":"@"}
                </span>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:12, color:n.read?C.muted:C.text, lineHeight:1.4 }}>{n.text}</div>
                  <div style={{ fontSize:10, color:C.dim, marginTop:3 }}>{n.time} ago</div>
                </div>
                {!n.read && <div style={{ width:6, height:6, borderRadius:"50%", background:C.indigo, flexShrink:0, marginTop:4 }}/>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── DASHBOARD ─────────────────────────────────────────────────────
const STATS = [
  { label:"Active Projects", value:12,  delta:"+2 this week", icon:"⬡", color:C.indigo },
  { label:"Pending Tasks",   value:47,  delta:"-8 from last week",icon:"◎", color:C.amber  },
  { label:"Completed",       value:189, delta:"+23 this week", icon:"✓",  color:C.emerald },
  { label:"Team Members",    value:24,  delta:"3 online now",  icon:"⊕",  color:C.purple  },
];

function StatCard({ s, i }) {
  const n = useAnimatedNumber(s.value, 1000 + i*200);
  return (
    <div className="card" style={{
      padding:"20px 24px", animation:`fadeUp 0.4s ease ${i*0.08}s both`,
      background:`linear-gradient(160deg,${C.surface},${C.surfaceHi})`
    }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
        <div>
          <div style={{ fontSize:11, color:C.muted, fontWeight:600, letterSpacing:"0.8px", textTransform:"uppercase", marginBottom:8 }}>{s.label}</div>
          <div style={{ fontSize:36, fontWeight:800, fontFamily:"'Space Grotesk',sans-serif", color:C.text, lineHeight:1 }}>{n}</div>
          <div style={{ fontSize:11, color:C.muted, marginTop:6 }}>{s.delta}</div>
        </div>
        <div style={{
          width:44, height:44, borderRadius:6,
          background:`linear-gradient(135deg,${s.color}33,${s.color}11)`,
          border:`1px solid ${s.color}44`,
          display:"flex", alignItems:"center", justifyContent:"center",
          fontSize:20, color:s.color
        }}>{s.icon}</div>
      </div>
    </div>
  );
}

function MiniBar({ pct, color }) {
  const bars = 12;
  return (
    <div style={{ display:"flex", gap:3, alignItems:"flex-end", height:40 }}>
      {Array.from({length:bars}).map((_,i) => {
        const h = 8 + Math.sin((i/bars)*Math.PI*2 + 1)*14 + Math.random()*8;
        return (
          <div key={i} style={{
            flex:1, borderRadius:"2px 2px 0 0", height:h,
            background: i > bars*(pct/100) ? C.dim : color,
            opacity: i > bars*(pct/100) ? 0.3 : 0.7+i*0.02
          }}/>
        );
      })}
    </div>
  );
}

function Dashboard({ setActive }) {
  return (
    <div style={{ padding:24, overflow:"auto", flex:1 }}>
      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:24 }}>
        {STATS.map((s,i) => <StatCard key={s.label} s={s} i={i}/>)}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 320px", gap:16 }}>
        {/* Projects */}
        <div className="card" style={{ padding:20, animation:"fadeUp 0.4s ease 0.3s both", gridColumn:"span 2" }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
            <span style={{ fontWeight:700, fontFamily:"'Space Grotesk',sans-serif", fontSize:15 }}>Active Projects</span>
            <button className="btn-ghost" style={{ fontSize:12, padding:"5px 12px" }} onClick={()=>setActive("projects")}>View all →</button>
          </div>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {PROJECTS.map((p,i) => (
              <div key={p.id} style={{
                display:"flex", alignItems:"center", gap:14, padding:"14px 16px",
                background:C.bg, borderRadius:6, border:`1px solid ${C.border}`,
                animation:`fadeUp 0.3s ease ${0.3+i*0.08}s both`, cursor:"pointer",
                transition:"border-color 0.2s"
              }}
              onMouseEnter={e=>e.currentTarget.style.borderColor=p.color+"66"}
              onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}
              onClick={()=>setActive("board")}
              >
                <div style={{
                  width:40, height:40, borderRadius:5, flexShrink:0,
                  background:`linear-gradient(135deg,${p.color}44,${p.color}22)`,
                  border:`1px solid ${p.color}44`,
                  display:"flex", alignItems:"center", justifyContent:"center", fontSize:18
                }}>{p.emoji}</div>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontWeight:600, fontSize:13, marginBottom:6 }}>{p.name}</div>
                  <ProgressBar pct={p.progress} color={p.color}/>
                </div>
                <div style={{ textAlign:"right", flexShrink:0 }}>
                  <div style={{ fontSize:18, fontWeight:800, fontFamily:"'Space Grotesk',sans-serif", color:p.color }}>{p.progress}%</div>
                  <div style={{ fontSize:10, color:C.muted }}>{p.status}</div>
                </div>
                <div style={{ display:"flex" }}>
                  {p.members.slice(0,3).map((mid,j) => (
                    <div key={mid} style={{ marginLeft: j===0?0:-8, zIndex:3-j }}>
                      <Avatar id={mid} size={26}/>
                    </div>
                  ))}
                  {p.members.length > 3 && (
                    <div style={{
                      width:26, height:26, borderRadius:"50%", marginLeft:-8,
                      background:C.surfaceHi, border:`2px solid ${C.surface}`,
                      display:"flex", alignItems:"center", justifyContent:"center",
                      fontSize:9, color:C.muted, fontWeight:700
                    }}>+{p.members.length-3}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Activity + Team */}
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>
          {/* Activity */}
          <div className="card" style={{ padding:20, animation:"fadeUp 0.4s ease 0.35s both" }}>
            <div style={{ fontWeight:700, fontFamily:"'Space Grotesk',sans-serif", fontSize:15, marginBottom:14 }}>Live Activity</div>
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {ACTIVITIES.map((a,i) => (
                <div key={a.id} style={{ display:"flex", gap:10, alignItems:"flex-start", animation:`fadeUp 0.3s ease ${0.35+i*0.06}s both` }}>
                  <Avatar id={a.user} size={28}/>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ fontSize:12, color:C.text, lineHeight:1.4 }}>
                      <span style={{ fontWeight:600 }}>{member(a.user).name}</span>
                      <span style={{ color:C.muted }}> {a.action} </span>
                      <span style={{ color:C.indigo, fontWeight:500 }}>{a.target}</span>
                    </div>
                    <div style={{ fontSize:10, color:C.dim, marginTop:2 }}>{a.time}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Online team */}
          <div className="card" style={{ padding:20, animation:"fadeUp 0.4s ease 0.4s both" }}>
            <div style={{ fontWeight:700, fontFamily:"'Space Grotesk',sans-serif", fontSize:15, marginBottom:14 }}>Team Online</div>
            <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
              {MEMBERS.slice(0,4).map((m,i) => (
                <div key={m.id} style={{ display:"flex", alignItems:"center", gap:10 }}>
                  <div style={{ position:"relative" }}>
                    <Avatar id={m.id} size={30}/>
                    <div style={{
                      position:"absolute", bottom:0, right:0,
                      width:8, height:8, borderRadius:"50%",
                      background: i<3?C.emerald:C.dim,
                      border:`2px solid ${C.surface}`
                    }}/>
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:12, fontWeight:600 }}>{m.name}</div>
                    <div style={{ fontSize:10, color:C.muted }}>{m.role}</div>
                  </div>
                  <MiniBar pct={60+i*10} color={m.color}/>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── BOARD VIEW ────────────────────────────────────────────────────
function TaskCard({ task, onClick, onDragStart }) {
  const m = priorityMeta[task.priority] || priorityMeta.Medium;
  const done = task.subtasks.filter(s=>s.d).length;
  const total = task.subtasks.length;
  return (
    <div
      draggable
      onDragStart={onDragStart}
      onClick={onClick}
      style={{
        background:C.surface, border:`1px solid ${C.border}`,
        borderRadius:6, padding:"14px", cursor:"grab",
        transition:"all 0.2s", marginBottom:8,
        boxShadow:"0 2px 8px rgba(0,0,0,0.3)"
      }}
      onMouseEnter={e=>{
        e.currentTarget.style.borderColor=m.color+"66";
        e.currentTarget.style.transform="translateY(-1px)";
        e.currentTarget.style.boxShadow="0 6px 24px rgba(0,0,0,0.4)";
      }}
      onMouseLeave={e=>{
        e.currentTarget.style.borderColor=C.border;
        e.currentTarget.style.transform="translateY(0)";
        e.currentTarget.style.boxShadow="0 2px 8px rgba(0,0,0,0.3)";
      }}
    >
      <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginBottom:8 }}>
        <PriorityBadge p={task.priority}/>
        {task.tags.map(t=><Tag key={t} label={t}/>)}
      </div>
      <div style={{ fontSize:13, fontWeight:600, lineHeight:1.4, marginBottom:10, color:C.text }}>{task.title}</div>
      {task.progress > 0 && (
        <div style={{ marginBottom:10 }}>
          <ProgressBar pct={task.progress} color={m.color} height={3}/>
        </div>
      )}
      {total > 0 && (
        <div style={{ fontSize:11, color:C.muted, marginBottom:10 }}>
          ☑ {done}/{total} subtasks
        </div>
      )}
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div style={{ display:"flex", gap:10 }}>
          {task.comments > 0 && <span style={{ fontSize:11, color:C.dim }}>💬 {task.comments}</span>}
          {task.due && <span style={{ fontSize:11, color:C.dim }}>📅 {task.due}</span>}
        </div>
        <Avatar id={task.assignee} size={22}/>
      </div>
    </div>
  );
}

function BoardColumn({ col, tasks, onTaskClick, onDrop, onDragOver, dragging }) {
  const meta = colColors[col.title] || colColors["To Do"];
  return (
    <div
      onDrop={onDrop}
      onDragOver={onDragOver}
      style={{
        width:260, flexShrink:0, display:"flex", flexDirection:"column",
        background: dragging ? meta.bg : "transparent",
        borderRadius:8, border: dragging ? `1px dashed ${meta.dot}66` : "1px solid transparent",
        transition:"all 0.2s", padding:4
      }}
    >
      {/* Column header */}
      <div style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 10px 12px" }}>
        <div style={{
          width:8, height:8, borderRadius:"50%",
          background:meta.dot, boxShadow:`0 0 6px ${meta.dot}`
        }}/>
        <span style={{ fontSize:12, fontWeight:700, fontFamily:"'Space Grotesk',sans-serif", color:C.text, flex:1 }}>{col.title}</span>
        <span style={{
          fontSize:10, fontWeight:700, padding:"2px 7px", borderRadius:99,
          background:"rgba(255,255,255,0.06)", color:C.muted
        }}>{tasks.length}</span>
        <button style={{ background:"transparent", border:"none", color:C.dim, cursor:"pointer", fontSize:16, lineHeight:1 }}>+</button>
      </div>

      {/* Tasks */}
      <div style={{ flex:1, overflowY:"auto", padding:"0 4px 4px" }}>
        {tasks.map(t => (
          <TaskCard key={t.id} task={t}
            onClick={() => onTaskClick(t)}
            onDragStart={() => {}}
          />
        ))}
      </div>
    </div>
  );
}

// ── TASK DETAIL MODAL ─────────────────────────────────────────────
function TaskModal({ task, onClose }) {
  const [comment, setComment] = useState("");
  const [subtasks, setSubtasks] = useState(task.subtasks.map(s=>({...s})));
  const m = priorityMeta[task.priority] || priorityMeta.Medium;
  const done = subtasks.filter(s=>s.d).length;
  const pct = subtasks.length ? Math.round(done/subtasks.length*100) : task.progress;

  return (
    <div style={{
      position:"fixed", inset:0, background:"rgba(0,0,0,0.75)", backdropFilter:"blur(4px)",
      display:"flex", alignItems:"center", justifyContent:"center", zIndex:200,
      padding:24, animation:"fadeUp 0.2s ease"
    }} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{
        background:C.surfaceHi, border:`1px solid ${C.border}`, borderRadius:8,
        width:"100%", maxWidth:680, maxHeight:"85vh", overflow:"hidden",
        display:"flex", flexDirection:"column", boxShadow:"0 40px 120px rgba(0,0,0,0.7)"
      }}>
        {/* Header */}
        <div style={{ padding:"20px 24px", borderBottom:`1px solid ${C.border}`, display:"flex", gap:12, alignItems:"flex-start" }}>
          <div style={{ flex:1 }}>
            <div style={{ display:"flex", gap:8, marginBottom:10 }}>
              <PriorityBadge p={task.priority}/>
              {task.tags.map(t=><Tag key={t} label={t}/>)}
            </div>
            <div style={{ fontSize:18, fontWeight:700, fontFamily:"'Space Grotesk',sans-serif", lineHeight:1.3 }}>{task.title}</div>
          </div>
          <button onClick={onClose} style={{ background:"transparent", border:`1px solid ${C.border}`, color:C.muted, width:32, height:32, borderRadius:8, cursor:"pointer", fontSize:16, display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
        </div>

        <div style={{ overflow:"auto", flex:1, padding:"20px 24px", display:"flex", gap:20 }}>
          {/* Left */}
          <div style={{ flex:1, display:"flex", flexDirection:"column", gap:18 }}>
            {/* Meta */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              {[
                { label:"Assignee",  val: <div style={{display:"flex",gap:8,alignItems:"center"}}><Avatar id={task.assignee} size={22}/><span style={{fontSize:12}}>{member(task.assignee).name}</span></div> },
                { label:"Due Date",  val: <span style={{fontSize:12,color:C.amber}}>📅 {task.due}</span> },
                { label:"Priority",  val: <span style={{fontSize:12,color:m.color}}>{task.priority}</span> },
                { label:"Progress",  val: <span style={{fontSize:12,color:C.indigo}}>{pct}%</span> },
              ].map(item=>(
                <div key={item.label} style={{ background:C.bg, borderRadius:5, padding:"10px 14px", border:`1px solid ${C.border}` }}>
                  <div style={{ fontSize:10, color:C.muted, marginBottom:6, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.6px" }}>{item.label}</div>
                  {item.val}
                </div>
              ))}
            </div>

            {/* Progress */}
            <div>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8, fontSize:12 }}>
                <span style={{ color:C.muted, fontWeight:600 }}>Overall Progress</span>
                <span style={{ color:m.color, fontWeight:700 }}>{pct}%</span>
              </div>
              <ProgressBar pct={pct} color={m.color} height={8}/>
            </div>

            {/* Subtasks */}
            {subtasks.length > 0 && (
              <div>
                <div style={{ fontSize:12, fontWeight:700, color:C.muted, marginBottom:10, textTransform:"uppercase", letterSpacing:"0.6px" }}>Subtasks ({done}/{subtasks.length})</div>
                <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                  {subtasks.map((st,i) => (
                    <label key={i} style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 12px", background:C.bg, borderRadius:8, border:`1px solid ${C.border}`, cursor:"pointer" }}>
                      <input type="checkbox" checked={st.d} onChange={() => setSubtasks(prev=>prev.map((s,j)=>j===i?{...s,d:!s.d}:s))}
                        style={{ width:14, height:14, accentColor:C.indigo }}/>
                      <span style={{ fontSize:12, color:st.d?C.muted:C.text, textDecoration:st.d?"line-through":"none" }}>{st.t}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: comments */}
          <div style={{ width:220, display:"flex", flexDirection:"column", gap:10 }}>
            <div style={{ fontSize:12, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:"0.6px" }}>Comments ({task.comments})</div>
            <div style={{ flex:1, display:"flex", flexDirection:"column", gap:8 }}>
              {Array.from({length:Math.min(task.comments,3)}).map((_,i)=>{
                const mid = MEMBERS[i%MEMBERS.length].id;
                return (
                  <div key={i} style={{ background:C.bg, borderRadius:5, padding:"10px 12px", border:`1px solid ${C.border}` }}>
                    <div style={{ display:"flex", gap:8, marginBottom:6 }}>
                      <Avatar id={mid} size={20}/>
                      <div>
                        <div style={{ fontSize:11, fontWeight:600 }}>{member(mid).name}</div>
                        <div style={{ fontSize:9, color:C.dim }}>2h ago</div>
                      </div>
                    </div>
                    <div style={{ fontSize:11, color:C.muted, lineHeight:1.4 }}>
                      {["Looks good, let's ship it!","Need more context here.","Working on this now."][i]}
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ display:"flex", gap:8 }}>
              <input value={comment} onChange={e=>setComment(e.target.value)}
                placeholder="Add comment…"
                style={{
                  flex:1, background:C.bg, border:`1px solid ${C.border}`,
                  borderRadius:8, padding:"7px 10px", color:C.text, fontSize:12,
                  outline:"none", fontFamily:"'Inter',sans-serif"
                }}
              />
              <button className="btn-primary" style={{ padding:"7px 12px", fontSize:12 }} onClick={()=>setComment("")}>→</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── BOARD PAGE ────────────────────────────────────────────────────
function BoardPage() {
  const [cols, setCols] = useState(() => {
    const c = INIT_COLS.map(col=>({...col, tasks:[]}));
    SEED_TASKS.forEach(t=>{
      const col = c.find(col=>col.id===t.colId);
      if(col) col.tasks.push({...t});
    });
    return c;
  });
  const [view, setView] = useState("Board");
  const [selectedTask, setSelectedTask] = useState(null);
  const [draggingId, setDraggingId] = useState(null);
  const [overColId, setOverColId] = useState(null);

  const allTasks = cols.flatMap(c=>c.tasks);

  const handleDrop = (colId) => {
    if (!draggingId) return;
    setCols(prev => {
      let moved;
      const next = prev.map(col=>({
        ...col,
        tasks: col.tasks.filter(t=>{ if(t.id===draggingId){moved=t;return false;}return true; })
      }));
      return next.map(col=>col.id===colId?{...col,tasks:[...col.tasks,moved]}:col);
    });
    setDraggingId(null); setOverColId(null);
  };

  return (
    <>
      <Topbar title="TaskFlow Pro" subtitle="Kanban Board · Sprint 4" view={view} setView={setView} notifCount={3} setActive={()=>{}}/>

      {view==="Board" ? (
        <div style={{ flex:1, overflow:"auto", padding:"16px 20px", display:"flex", gap:12 }}>
          {cols.map(col => (
            <BoardColumn key={col.id} col={col} tasks={col.tasks}
              onTaskClick={setSelectedTask}
              onDrop={()=>handleDrop(col.id)}
              onDragOver={e=>{e.preventDefault();setOverColId(col.id)}}
              dragging={overColId===col.id}
            />
          ))}
        </div>
      ) : (
        /* List view */
        <div style={{ flex:1, overflow:"auto", padding:24 }}>
          <div className="card" style={{ overflow:"hidden" }}>
            <table style={{ width:"100%", borderCollapse:"collapse" }}>
              <thead>
                <tr style={{ background:C.bg }}>
                  {["Task","Priority","Assignee","Status","Due","Progress"].map(h=>(
                    <th key={h} style={{ padding:"10px 16px", textAlign:"left", fontSize:11, color:C.muted, fontWeight:700, letterSpacing:"0.6px", textTransform:"uppercase", borderBottom:`1px solid ${C.border}` }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {allTasks.map((t,i)=>{
                  const col = cols.find(c=>c.tasks.some(tt=>tt.id===t.id));
                  return (
                    <tr key={t.id} style={{ borderBottom:`1px solid ${C.border}`, cursor:"pointer", transition:"background 0.15s" }}
                      onMouseEnter={e=>e.currentTarget.style.background=C.surfaceHi}
                      onMouseLeave={e=>e.currentTarget.style.background="transparent"}
                      onClick={()=>setSelectedTask(t)}
                    >
                      <td style={{ padding:"12px 16px", fontSize:13, fontWeight:500 }}>{t.title}</td>
                      <td style={{ padding:"12px 16px" }}><PriorityBadge p={t.priority}/></td>
                      <td style={{ padding:"12px 16px" }}><Avatar id={t.assignee} size={24}/></td>
                      <td style={{ padding:"12px 16px" }}>
                        {col && <span style={{
                          fontSize:10, padding:"3px 8px", borderRadius:99, fontWeight:700,
                          background:(colColors[col.title]||colColors["To Do"]).bg,
                          color:(colColors[col.title]||colColors["To Do"]).dot
                        }}>{col.title}</span>}
                      </td>
                      <td style={{ padding:"12px 16px", fontSize:12, color:C.muted }}>{t.due}</td>
                      <td style={{ padding:"12px 16px", width:100 }}>
                        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                          <ProgressBar pct={t.progress} color={C.indigo}/>
                          <span style={{ fontSize:11, color:C.muted, flexShrink:0 }}>{t.progress}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedTask && <TaskModal task={selectedTask} onClose={()=>setSelectedTask(null)}/>}
    </>
  );
}

// ── ANALYTICS PAGE ────────────────────────────────────────────────
const CHART_DATA = [
  { month:"Jan", done:34, pending:12 },
  { month:"Feb", done:48, pending:18 },
  { month:"Mar", done:42, pending:9  },
  { month:"Apr", done:61, pending:22 },
  { month:"May", done:55, pending:15 },
  { month:"Jun", done:73, pending:8  },
];

function BarChart() {
  const max = 100;
  return (
    <div style={{ display:"flex", alignItems:"flex-end", gap:10, height:140, padding:"0 8px" }}>
      {CHART_DATA.map((d,i) => (
        <div key={d.month} style={{ flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:4 }}>
          <div style={{ width:"100%", display:"flex", gap:3, alignItems:"flex-end", height:120, animation:`fadeUp 0.4s ease ${i*0.08}s both` }}>
            <div style={{
              flex:1, background:`linear-gradient(to top,${C.indigo},${C.purple})`,
              borderRadius:"4px 4px 0 0", height:`${d.done/max*100}%`,
              transition:"height 0.8s cubic-bezier(0.34,1.56,0.64,1)"
            }}/>
            <div style={{
              flex:1, background:`linear-gradient(to top,${C.amber}88,${C.orange}44)`,
              borderRadius:"4px 4px 0 0", height:`${d.pending/max*100}%`,
              transition:"height 0.8s cubic-bezier(0.34,1.56,0.64,1)"
            }}/>
          </div>
          <span style={{ fontSize:10, color:C.muted }}>{d.month}</span>
        </div>
      ))}
    </div>
  );
}

function DonutChart({ data }) {
  const total = data.reduce((a,d)=>a+d.v,0);
  let angle = -90;
  const r=44, cx=60, cy=60, stroke=14;
  const segs = data.map(d=>{
    const sweep = d.v/total*360;
    const start = angle; angle+=sweep;
    const s=start*Math.PI/180, e=(start+sweep)*Math.PI/180;
    const la=sweep>180?1:0;
    const x1=cx+r*Math.cos(s), y1=cy+r*Math.sin(s);
    const x2=cx+r*Math.cos(e), y2=cy+r*Math.sin(e);
    return { path:`M ${x1} ${y1} A ${r} ${r} 0 ${la} 1 ${x2} ${y2}`, color:d.color, label:d.label, v:d.v };
  });
  return (
    <div style={{ display:"flex", alignItems:"center", gap:20 }}>
      <svg width={120} height={120} style={{ flexShrink:0 }}>
        {segs.map((s,i)=>(
          <path key={i} d={s.path} fill="none" stroke={s.color} strokeWidth={stroke} strokeLinecap="round"
            style={{ filter:`drop-shadow(0 0 4px ${s.color}66)` }}/>
        ))}
        <text x={cx} y={cy+5} textAnchor="middle" fill={C.text} style={{ fontSize:16, fontWeight:800, fontFamily:"'Space Grotesk',sans-serif" }}>{total}</text>
        <text x={cx} y={cy+18} textAnchor="middle" fill={C.muted} style={{ fontSize:9 }}>tasks</text>
      </svg>
      <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
        {segs.map(s=>(
          <div key={s.label} style={{ display:"flex", alignItems:"center", gap:8 }}>
            <div style={{ width:10, height:10, borderRadius:"50%", background:s.color, boxShadow:`0 0 6px ${s.color}` }}/>
            <span style={{ fontSize:11, color:C.muted }}>{s.label}</span>
            <span style={{ fontSize:11, fontWeight:700, color:s.color, marginLeft:"auto" }}>{s.v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function AnalyticsPage() {
  const donutData = [
    { label:"Done",        v:189, color:C.emerald },
    { label:"In Progress", v:47,  color:C.indigo  },
    { label:"Review",      v:23,  color:C.purple  },
    { label:"Backlog",     v:31,  color:C.dim     },
  ];
  return (
    <>
      <Topbar title="Analytics" subtitle="Performance overview · June 2026" notifCount={3} setActive={()=>{}}/>
      <div style={{ flex:1, overflow:"auto", padding:24 }}>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:16, marginBottom:16 }}>
          {[
            { label:"Completion Rate", value:"78%", delta:"↑ 12% vs last month", color:C.emerald },
            { label:"Avg Resolution",  value:"3.2d", delta:"↓ 0.5d improvement",  color:C.cyan   },
            { label:"Velocity Score",  value:"94",   delta:"↑ 8 pts this sprint",  color:C.purple },
          ].map((s,i)=>(
            <div key={s.label} className="card" style={{ padding:"20px 24px", animation:`fadeUp 0.3s ease ${i*0.1}s both` }}>
              <div style={{ fontSize:11, color:C.muted, textTransform:"uppercase", letterSpacing:"0.8px", marginBottom:8 }}>{s.label}</div>
              <div style={{ fontSize:36, fontWeight:800, fontFamily:"'Space Grotesk',sans-serif", color:s.color }}>{s.value}</div>
              <div style={{ fontSize:11, color:C.muted, marginTop:6 }}>{s.delta}</div>
            </div>
          ))}
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:16 }}>
          <div className="card" style={{ padding:20, animation:"fadeUp 0.4s ease 0.3s both" }}>
            <div style={{ fontWeight:700, fontFamily:"'Space Grotesk',sans-serif", marginBottom:4 }}>Task Completion Trend</div>
            <div style={{ fontSize:12, color:C.muted, marginBottom:16 }}>Completed vs Pending · 6 months</div>
            <BarChart/>
            <div style={{ display:"flex", gap:16, marginTop:12 }}>
              <div style={{ display:"flex", gap:6, alignItems:"center" }}><div style={{ width:10, height:10, borderRadius:2, background:`linear-gradient(${C.indigo},${C.purple})` }}/><span style={{ fontSize:11, color:C.muted }}>Completed</span></div>
              <div style={{ display:"flex", gap:6, alignItems:"center" }}><div style={{ width:10, height:10, borderRadius:2, background:C.amber }}/><span style={{ fontSize:11, color:C.muted }}>Pending</span></div>
            </div>
          </div>
          <div className="card" style={{ padding:20, animation:"fadeUp 0.4s ease 0.35s both" }}>
            <div style={{ fontWeight:700, fontFamily:"'Space Grotesk',sans-serif", marginBottom:4 }}>Task Distribution</div>
            <div style={{ fontSize:12, color:C.muted, marginBottom:20 }}>By status · all projects</div>
            <DonutChart data={donutData}/>
          </div>
        </div>

        {/* Team performance */}
        <div className="card" style={{ padding:20, marginTop:16, animation:"fadeUp 0.4s ease 0.4s both" }}>
          <div style={{ fontWeight:700, fontFamily:"'Space Grotesk',sans-serif", marginBottom:16 }}>Team Workload</div>
          <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
            {MEMBERS.map((m,i)=>{
              const load = [72,88,54,91,63][i];
              return (
                <div key={m.id} style={{ display:"flex", alignItems:"center", gap:14 }}>
                  <Avatar id={m.id} size={32}/>
                  <div style={{ width:120, flexShrink:0 }}>
                    <div style={{ fontSize:13, fontWeight:600 }}>{m.name}</div>
                    <div style={{ fontSize:11, color:C.muted }}>{m.role}</div>
                  </div>
                  <div style={{ flex:1 }}>
                    <ProgressBar pct={load} color={load>80?C.orange:C.indigo} height={6}/>
                  </div>
                  <div style={{ width:40, textAlign:"right", fontSize:13, fontWeight:700, color:load>80?C.orange:C.text }}>{load}%</div>
                  <div style={{ width:60, textAlign:"right", fontSize:11, color:C.muted }}>{[8,12,6,14,9][i]} tasks</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}

// ── TEAM PAGE ─────────────────────────────────────────────────────
function TeamPage() {
  return (
    <>
      <Topbar title="Team" subtitle="5 members · 3 online" notifCount={3} setActive={()=>{}}/>
      <div style={{ flex:1, overflow:"auto", padding:24 }}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(260px,1fr))", gap:16 }}>
          {MEMBERS.map((m,i)=>{
            const online = i < 3;
            const tasks = [8,12,6,14,9][i];
            return (
              <div key={m.id} className="card" style={{
                padding:24, textAlign:"center", animation:`fadeUp 0.4s ease ${i*0.08}s both`,
                background:`linear-gradient(160deg,${C.surface},${C.surfaceHi})`
              }}>
                <div style={{ position:"relative", display:"inline-block", marginBottom:14 }}>
                  <Avatar id={m.id} size={64}/>
                  <div style={{
                    position:"absolute", bottom:2, right:2,
                    width:14, height:14, borderRadius:"50%",
                    background:online?C.emerald:C.dim, border:`2px solid ${C.surface}`
                  }}/>
                </div>
                <div style={{ fontSize:15, fontWeight:700, fontFamily:"'Space Grotesk',sans-serif" }}>{m.name}</div>
                <div style={{ fontSize:12, color:m.color, marginTop:4, marginBottom:14 }}>{m.role}</div>
                <div style={{ display:"flex", justifyContent:"center", gap:20, marginBottom:16 }}>
                  <div>
                    <div style={{ fontSize:18, fontWeight:800, fontFamily:"'Space Grotesk',sans-serif" }}>{tasks}</div>
                    <div style={{ fontSize:10, color:C.muted }}>Tasks</div>
                  </div>
                  <div>
                    <div style={{ fontSize:18, fontWeight:800, fontFamily:"'Space Grotesk',sans-serif" }}>{[3,2,4,1,2][i]}</div>
                    <div style={{ fontSize:10, color:C.muted }}>Projects</div>
                  </div>
                  <div>
                    <div style={{ fontSize:18, fontWeight:800, fontFamily:"'Space Grotesk',sans-serif" }}>{[94,87,72,96,81][i]}%</div>
                    <div style={{ fontSize:10, color:C.muted }}>Rate</div>
                  </div>
                </div>
                <ProgressBar pct={[94,87,72,96,81][i]} color={m.color}/>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}

// ── PROJECTS PAGE ─────────────────────────────────────────────────
function ProjectsPage({ setActive }) {
  return (
    <>
      <Topbar title="Projects" subtitle="4 active projects" notifCount={3} setActive={setActive}/>
      <div style={{ flex:1, overflow:"auto", padding:24 }}>
        <div style={{ display:"flex", justifyContent:"flex-end", marginBottom:16 }}>
          <button className="btn-primary">+ New Project</button>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))", gap:16 }}>
          {PROJECTS.map((p,i)=>(
            <div key={p.id} className="card" style={{
              padding:20, animation:`fadeUp 0.4s ease ${i*0.1}s both`, cursor:"pointer",
              background:`linear-gradient(160deg,${C.surface},${C.surfaceHi})`
            }}
            onClick={()=>setActive("board")}
            onMouseEnter={e=>e.currentTarget.style.borderColor=p.color+"66"}
            onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}
            >
              <div style={{ display:"flex", gap:12, alignItems:"center", marginBottom:16 }}>
                <div style={{
                  width:48, height:48, borderRadius:6, flexShrink:0,
                  background:`linear-gradient(135deg,${p.color}44,${p.color}22)`,
                  border:`1px solid ${p.color}44`,
                  display:"flex", alignItems:"center", justifyContent:"center", fontSize:22
                }}>{p.emoji}</div>
                <div>
                  <div style={{ fontWeight:700, fontFamily:"'Space Grotesk',sans-serif", fontSize:15 }}>{p.name}</div>
                  <span style={{
                    fontSize:10, padding:"2px 8px", borderRadius:99,
                    background:`${p.color}22`, color:p.color, fontWeight:700
                  }}>{p.status}</span>
                </div>
              </div>
              <div style={{ marginBottom:12 }}>
                <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginBottom:6 }}>
                  <span style={{ color:C.muted }}>Progress</span>
                  <span style={{ fontWeight:700, color:p.color }}>{p.progress}%</span>
                </div>
                <ProgressBar pct={p.progress} color={p.color} height={6}/>
              </div>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                <div style={{ display:"flex" }}>
                  {p.members.map((mid,j)=>(
                    <div key={mid} style={{ marginLeft:j===0?0:-8, zIndex:5-j }}>
                      <Avatar id={mid} size={28}/>
                    </div>
                  ))}
                </div>
                <span style={{ fontSize:12, color:C.muted }}>{p.members.length} members</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

// ── LANDING PAGE ──────────────────────────────────────────────────
function LandingPage({ onEnter }) {
  const [hovered, setHovered] = useState(null);
  const features = [
    { icon:"⬡", title:"Kanban Boards", desc:"Drag-and-drop task management with smooth animations and real-time updates.", color:C.indigo },
    { icon:"◈", title:"Analytics",     desc:"Deep insights into team performance, burndown charts, and velocity scores.", color:C.purple },
    { icon:"⊕", title:"Collaboration", desc:"Real-time presence, comments, mentions, and live activity feeds.", color:C.cyan   },
    { icon:"◫", title:"Calendar",      desc:"Visual deadline management with daily, weekly, and monthly views.", color:C.emerald},
    { icon:"⚡", title:"Automations",  desc:"Smart workflows that trigger on conditions and reduce manual toil.", color:C.amber  },
    { icon:"🔒", title:"Enterprise Security", desc:"JWT auth, RBAC, SSO, and audit logs for complete peace of mind.", color:C.pink  },
  ];
  return (
    <div style={{ minHeight:"100vh", background:C.bg, overflow:"auto" }}>
      {/* Noise overlay */}
      <div style={{ position:"fixed", inset:0, opacity:0.025, backgroundImage:"url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")", backgroundSize:"200px", pointerEvents:"none", zIndex:0 }}/>

      {/* Nav */}
      <nav style={{ position:"sticky", top:0, zIndex:100, background:"rgba(15,16,18,0.90)", backdropFilter:"blur(20px)", borderBottom:`1px solid ${C.border}`, padding:"14px 48px", display:"flex", alignItems:"center", gap:32 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:18 }}>
          <div style={{ width:32, height:32, borderRadius:9, background:"linear-gradient(135deg,#00C9A7,#7C6AF7)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:16 }}>⚡</div>
          TaskFlow <span style={{ color:C.indigo }}>Pro</span>
        </div>
        <div style={{ display:"flex", gap:24, marginLeft:"auto" }}>
          {["Features","Pricing","About"].map(l=>(
            <span key={l} style={{ fontSize:14, color:C.muted, cursor:"pointer", fontWeight:500, transition:"color 0.2s" }}
              onMouseEnter={e=>e.target.style.color=C.text}
              onMouseLeave={e=>e.target.style.color=C.muted}
            >{l}</span>
          ))}
        </div>
        <button className="btn-primary" onClick={onEnter} style={{ marginLeft:16 }}>Open App →</button>
      </nav>

      {/* Hero */}
      <section style={{ padding:"100px 48px 80px", textAlign:"center", position:"relative" }}>
        {/* Glow orbs */}
        <div style={{ position:"absolute", top:0, left:"20%", width:400, height:400, borderRadius:"50%", background:`radial-gradient(circle,${C.indigo}22 0%,transparent 70%)`, filter:"blur(40px)", pointerEvents:"none" }}/>
        <div style={{ position:"absolute", top:60, right:"15%", width:300, height:300, borderRadius:"50%", background:`radial-gradient(circle,${C.purple}15 0%,transparent 70%)`, filter:"blur(40px)", pointerEvents:"none" }}/>

        <div style={{ position:"relative", zIndex:1 }}>
          <div style={{
            display:"inline-flex", alignItems:"center", gap:8, padding:"6px 16px",
            borderRadius:99, border:`1px solid ${C.indigo}44`, background:"rgba(91,110,245,0.1)",
            fontSize:12, color:C.indigo, fontWeight:600, marginBottom:28, letterSpacing:"0.5px"
          }}>⚡ Now with AI-powered task suggestions</div>

          <h1 style={{
            fontSize:"clamp(40px,6vw,72px)", fontFamily:"'Space Grotesk',sans-serif",
            fontWeight:800, lineHeight:1.1, marginBottom:24,
            background:"linear-gradient(135deg,#EDEEF0 20%,#00C9A7 100%)",
            WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent"
          }}>
            Manage Projects Smarter,<br/>Collaborate Faster
          </h1>
          <p style={{ fontSize:18, color:C.muted, maxWidth:560, margin:"0 auto 40px", lineHeight:1.6 }}>
            The enterprise project management platform your team has been waiting for. Kanban boards, analytics, real-time collaboration — all in one.
          </p>
          <div style={{ display:"flex", gap:12, justifyContent:"center" }}>
            <button className="btn-primary" style={{ fontSize:15, padding:"13px 28px" }} onClick={onEnter}>Start Free Trial</button>
            <button className="btn-ghost" style={{ fontSize:15, padding:"13px 28px" }}>Book a Demo</button>
          </div>

          {/* Social proof */}
          <div style={{ marginTop:48, display:"flex", justifyContent:"center", gap:32 }}>
            {[["12,000+","Teams"],["98%","Satisfaction"],["4.9★","Rating"]].map(([v,l])=>(
              <div key={l}>
                <div style={{ fontSize:24, fontWeight:800, fontFamily:"'Space Grotesk',sans-serif", color:C.text }}>{v}</div>
                <div style={{ fontSize:12, color:C.muted }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section style={{ padding:"60px 48px", maxWidth:1200, margin:"0 auto" }}>
        <div style={{ textAlign:"center", marginBottom:48 }}>
          <h2 style={{ fontSize:36, fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, marginBottom:12 }}>Everything your team needs</h2>
          <p style={{ color:C.muted, fontSize:16 }}>Built for startups, enterprises, and everything in between.</p>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:20 }}>
          {features.map((f,i)=>(
            <div key={f.title}
              onMouseEnter={()=>setHovered(i)}
              onMouseLeave={()=>setHovered(null)}
              style={{
                padding:24, borderRadius:8, border:`1px solid ${hovered===i?f.color+"55":C.border}`,
                background:hovered===i?`linear-gradient(135deg,${f.color}0D,${C.surfaceHi})`:`linear-gradient(135deg,${C.surface},${C.surfaceHi})`,
                transition:"all 0.25s", cursor:"default",
                boxShadow:hovered===i?`0 8px 40px ${f.color}20`:"none"
              }}>
              <div style={{
                width:48, height:48, borderRadius:6, marginBottom:16,
                background:`linear-gradient(135deg,${f.color}33,${f.color}11)`,
                border:`1px solid ${f.color}44`,
                display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:22, color:f.color,
                boxShadow:hovered===i?`0 0 16px ${f.color}44`:"none",
                transition:"box-shadow 0.25s"
              }}>{f.icon}</div>
              <div style={{ fontSize:16, fontWeight:700, fontFamily:"'Space Grotesk',sans-serif", marginBottom:8 }}>{f.title}</div>
              <div style={{ fontSize:13, color:C.muted, lineHeight:1.6 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section style={{ padding:"60px 48px", maxWidth:900, margin:"0 auto" }}>
        <div style={{ textAlign:"center", marginBottom:48 }}>
          <h2 style={{ fontSize:36, fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, marginBottom:12 }}>Simple, transparent pricing</h2>
          <p style={{ color:C.muted }}>No hidden fees. Cancel anytime.</p>
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:20 }}>
          {[
            { name:"Starter", price:"$0", features:["5 projects","3 members","Basic analytics","Community support"], color:C.dim, highlight:false },
            { name:"Pro",     price:"$12", per:"/mo", features:["Unlimited projects","25 members","Advanced analytics","Priority support","AI features"], color:C.indigo, highlight:true },
            { name:"Enterprise", price:"Custom", features:["Unlimited everything","SSO & SAML","Audit logs","SLA","Dedicated support"], color:C.purple, highlight:false },
          ].map((p,i)=>(
            <div key={p.name} style={{
              padding:28, borderRadius:8, position:"relative",
              border:`1px solid ${p.highlight?p.color:C.border}`,
              background:p.highlight?`linear-gradient(135deg,${p.color}18,${C.surfaceHi})`:`linear-gradient(135deg,${C.surface},${C.surfaceHi})`,
              boxShadow:p.highlight?`0 0 40px ${p.color}30`:"none"
            }}>
              {p.highlight && <div style={{ position:"absolute", top:-12, left:"50%", transform:"translateX(-50%)", background:p.color, color:"#fff", fontSize:10, fontWeight:700, padding:"3px 12px", borderRadius:99, letterSpacing:"1px" }}>MOST POPULAR</div>}
              <div style={{ fontSize:13, color:C.muted, fontWeight:600, marginBottom:8 }}>{p.name}</div>
              <div style={{ display:"flex", alignItems:"baseline", gap:2, marginBottom:20 }}>
                <span style={{ fontSize:36, fontWeight:800, fontFamily:"'Space Grotesk',sans-serif", color:p.highlight?p.color:C.text }}>{p.price}</span>
                {p.per && <span style={{ color:C.muted, fontSize:13 }}>{p.per} / user</span>}
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:24 }}>
                {p.features.map(f=>(
                  <div key={f} style={{ display:"flex", gap:8, fontSize:13, color:C.muted }}>
                    <span style={{ color:C.emerald, fontWeight:700 }}>✓</span>{f}
                  </div>
                ))}
              </div>
              <button onClick={onEnter} className={p.highlight?"btn-primary":"btn-ghost"} style={{ width:"100%", padding:"11px" }}>
                {p.name==="Enterprise"?"Contact Sales":"Get started"}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop:`1px solid ${C.border}`, padding:"32px 48px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, fontFamily:"'Space Grotesk',sans-serif", fontWeight:800, fontSize:16 }}>
          <div style={{ width:28, height:28, borderRadius:8, background:"linear-gradient(135deg,#00C9A7,#7C6AF7)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>⚡</div>
          TaskFlow Pro
        </div>
        <div style={{ fontSize:12, color:C.dim }}>© 2026 TaskFlow Pro. Built with ⚡ for ambitious teams.</div>
        <div style={{ display:"flex", gap:16 }}>
          {["Privacy","Terms","Status"].map(l=><span key={l} style={{ fontSize:12, color:C.dim, cursor:"pointer" }}>{l}</span>)}
        </div>
      </footer>
    </div>
  );
}

// ── CALENDAR PAGE ─────────────────────────────────────────────────
function CalendarPage() {
  const days = ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"];
  const dates = Array.from({length:30},(_,i)=>i+1);
  const events = {
    3:[{t:"Sprint review",c:C.indigo}],
    7:[{t:"API deadline",c:C.pink}],
    12:[{t:"Design handoff",c:C.purple}],
    14:[{t:"Sprint planning",c:C.cyan}],
    18:[{t:"E2E tests due",c:C.orange}],
    22:[{t:"Release v2.0",c:C.emerald}],
    25:[{t:"Retro meeting",c:C.indigo}],
  };
  return (
    <>
      <Topbar title="Calendar" subtitle="June 2026" notifCount={3} setActive={()=>{}}/>
      <div style={{ flex:1, overflow:"auto", padding:24 }}>
        <div className="card" style={{ padding:20 }}>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:4, marginBottom:8 }}>
            {days.map(d=><div key={d} style={{ textAlign:"center", fontSize:11, fontWeight:700, color:C.muted, padding:"8px 0" }}>{d}</div>)}
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:4 }}>
            {/* offset */}
            {Array.from({length:6}).map((_,i)=><div key={i}/>)}
            {dates.map(d=>(
              <div key={d} style={{
                minHeight:80, borderRadius:5, padding:6,
                background: d===8?`linear-gradient(135deg,${C.indigo}33,${C.purple}22)`:C.surfaceHi,
                border:`1px solid ${d===8?C.indigo:C.border}`,
                cursor:"pointer", transition:"all 0.15s"
              }}
              onMouseEnter={e=>{ if(d!==8) e.currentTarget.style.borderColor=C.borderHi; }}
              onMouseLeave={e=>{ if(d!==8) e.currentTarget.style.borderColor=C.border; }}
              >
                <div style={{ fontSize:12, fontWeight: d===8?700:400, color:d===8?C.indigo:C.muted, marginBottom:4 }}>{d}</div>
                {events[d]?.map((ev,i)=>(
                  <div key={i} style={{
                    fontSize:10, padding:"2px 6px", borderRadius:4,
                    background:`${ev.c}22`, color:ev.c, fontWeight:600,
                    whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis"
                  }}>{ev.t}</div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

// ── ROOT ──────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("landing");
  const [active, setActive] = useState("dashboard");
  const notifCount = NOTIFICATIONS.filter(n=>!n.read).length;

  if (page === "landing") {
    return (
      <>
        <style>{GLOBAL_CSS}</style>
        <LandingPage onEnter={() => setPage("app")}/>
      </>
    );
  }

  const pageComponents = {
    dashboard: <Dashboard setActive={setActive}/>,
    projects:  <ProjectsPage setActive={setActive}/>,
    board:     <BoardPage/>,
    calendar:  <CalendarPage/>,
    analytics: <AnalyticsPage/>,
    team:      <TeamPage/>,
  };

  return (
    <>
      <style>{GLOBAL_CSS}</style>
      <div style={{ display:"flex", height:"100vh", overflow:"hidden", background:C.bg }}>
        <Sidebar active={active} setActive={setActive} notifCount={notifCount}/>
        <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
          {active !== "board" && (
            <Topbar
              title={active.charAt(0).toUpperCase()+active.slice(1)}
              notifCount={notifCount}
              setActive={setActive}
            />
          )}
          <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
            {pageComponents[active] || pageComponents.dashboard}
          </div>
        </div>
      </div>
    </>
  );
}
