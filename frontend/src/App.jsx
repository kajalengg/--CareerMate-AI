import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import {
  LayoutDashboard, UserRound, BriefcaseBusiness, FileText, Sparkles,
  MessageCircle, GraduationCap, LogOut, Bell, Search, Menu, X,
  Send, Upload, Plus, Trash2, CheckCircle2, Clock3, Users, BarChart3,
  Target, BookOpen, ChevronRight, LoaderCircle, ShieldCheck
} from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const client = axios.create({ baseURL: API });
client.interceptors.request.use(config => {
  const token = localStorage.getItem("cm_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const nav = [
  ["Dashboard", LayoutDashboard], ["My Profile", UserRound], ["Find Jobs", BriefcaseBusiness],
  ["My Applications", CheckCircle2], ["Resume Analyzer", FileText],
  ["Career Guidance", Target], ["Interview Prep", GraduationCap], ["AI Chatbot", MessageCircle]
];

function AuthScreen({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async e => {
    e.preventDefault(); setBusy(true); setError("");
    try {
      const { data } = await client.post(`/auth/${mode}`, form);
      if (mode === "register") { setMode("login"); setError("Registration successful. Please log in."); }
      else onLogin(data);
    } catch (err) { setError(err.response?.data?.message || "Could not connect to server. Check that backend is running."); }
    finally { setBusy(false); }
  };
  return <div className="auth-wrap"><div className="auth-visual"><div className="brand"><span className="brand-mark"><Sparkles /></span> CareerMate <b>AI</b></div><div className="hero-copy"><span className="eyebrow">YOUR CAREER. YOUR FUTURE.</span><h1>Turn your potential into your <em>next opportunity.</em></h1><p>One intelligent place to prepare, discover and grow your career.</p><div className="hero-points"><span><CheckCircle2 /> AI-powered career guidance</span><span><CheckCircle2 /> Resume and interview preparation</span><span><CheckCircle2 /> Job and placement tracking</span></div></div><div className="auth-foot">Built for students and future professionals.</div></div><div className="auth-panel"><form className="auth-card" onSubmit={submit}><div className="mobile-brand">CareerMate <b>AI</b></div><span className="eyebrow">{mode === "login" ? "WELCOME BACK" : "GET STARTED"}</span><h2>{mode === "login" ? "Sign in to your account" : "Create your student account"}</h2><p className="muted">Access your career dashboard and tools.</p>{mode === "register" && <label>Full name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Your full name" /></label>}<label>Email address<input required type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} placeholder="you@example.com" /></label><label>Password<input required minLength="8" type="password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} placeholder="At least 8 characters" /></label>{error && <div className={error.startsWith("Registration") ? "notice" : "error"}>{error}</div>}<button className="btn primary full" disabled={busy}>{busy ? <LoaderCircle className="spin" /> : null}{mode === "login" ? "Sign in" : "Create account"}</button><p className="switch-auth">{mode === "login" ? "New to CareerMate AI?" : "Already registered?"} <button type="button" onClick={()=>{setMode(mode==="login"?"register":"login");setError("");}}>{mode==="login"?"Create account":"Sign in"}</button></p></form></div></div>;
}

function App() {
  const [auth, setAuth] = useState(() => {
    try { return JSON.parse(localStorage.getItem("cm_user") || "null"); } catch { return null; }
  });
  const [page, setPage] = useState("Dashboard");
  const [mobileNav, setMobileNav] = useState(false);
  const [profile, setProfile] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [latestResume, setLatestResume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  const notify = message => { setToast(message); setTimeout(()=>setToast(""), 3200); };
  const logout = () => { localStorage.removeItem("cm_token"); localStorage.removeItem("cm_user"); setAuth(null); };
  const login = data => { localStorage.setItem("cm_token", data.token); localStorage.setItem("cm_user", JSON.stringify(data.user)); setAuth(data.user); };
  const refresh = async () => {
    if (!auth) return;
    setLoading(true);
    try {
      const [p,j,a,r] = await Promise.all([
        client.get("/profile"), client.get("/jobs"), client.get("/applications"), client.get("/resume/latest")
      ]);
      setProfile(p.data.user); setJobs(j.data.jobs || []); setApplications(a.data.applications || []); setLatestResume(r.data.resume);
    } catch (e) { if (e.response?.status === 401) logout(); else notify(e.response?.data?.message || "Some dashboard data could not load."); }
    finally { setLoading(false); }
  };
  useEffect(()=>{ refresh(); }, [auth?.id]);
  const isAdmin = auth?.role === "admin";

  if (!auth) return <AuthScreen onLogin={login} />;

  const content = page === "Dashboard"
    ? <Dashboard profile={profile} jobs={jobs} applications={applications} resume={latestResume} setPage={setPage} />
    : page === "My Profile" ? <ProfilePage profile={profile} onSave={async values=>{const {data}=await client.put("/profile",values);setProfile(data.user);notify("Profile saved successfully.");}} />
    : page === "Find Jobs" ? <JobsPage jobs={jobs} applications={applications} onApply={async id=>{try{await client.post(`/applications/${id}`);notify("Application submitted.");refresh();}catch(e){notify(e.response?.data?.message||"Application failed.");}}} />
    : page === "My Applications" ? <ApplicationsPage applications={applications} />
    : page === "Resume Analyzer" ? <ResumePage resume={latestResume} onAnalyzed={r=>{setLatestResume(r);notify("Resume analysis completed.");}} />
    : page === "Career Guidance" ? ( 
    <AIPage type="career" profile={profile} />
    )
    : page === "Interview Prep" ? ( 
    <AIPage type="interview" />
    )
    : page === "AI Chatbot" ? <ChatPage />
    : page === "Admin Panel" && isAdmin ? <AdminPage jobs={jobs} applications={applications} refresh={refresh} notify={notify} />
    : <Dashboard profile={profile} jobs={jobs} applications={applications} resume={latestResume} setPage={setPage} />;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav?"open":""}`}>
      <div className="side-brand"><span className="brand-mark"><Sparkles /></span><span>CareerMate <b>AI</b></span><button className="mobile-close" onClick={()=>setMobileNav(false)}><X /></button></div>
      <div className="side-label">WORKSPACE</div>
      <nav>{nav.map(([label,Icon])=><button key={label} className={`nav-item ${page===label?"active":""}`} onClick={()=>{setPage(label);setMobileNav(false);}}><Icon size={18}/>{label}</button>)}
      {isAdmin && <><div className="side-label admin-label">ADMINISTRATION</div><button className={`nav-item ${page==="Admin Panel"?"active":""}`} onClick={()=>{setPage("Admin Panel");setMobileNav(false);}}><ShieldCheck size={18}/>Admin Panel</button></>}
      </nav>
      <div className="side-bottom"><div className="help-card"><Sparkles size={18}/><b>Keep moving forward</b><p>Small improvements create big career progress.</p></div><div className="side-user"><div className="avatar">{auth.name?.[0]?.toUpperCase()}</div><div className="user-meta"><b>{auth.name}</b><small>{auth.role}</small></div><button title="Log out" onClick={logout}><LogOut size={17}/></button></div></div>
    </aside>
    <main className="main-area"><header className="topbar"><button className="mobile-menu" onClick={()=>setMobileNav(true)}><Menu /></button><div className="crumb">Workspace <ChevronRight size={14}/><b>{page}</b></div><div className="top-actions"><span className="live-dot">●</span><span className="top-date">Career development workspace</span><div className="avatar small">{auth.name?.[0]?.toUpperCase()}</div></div></header><div className="page-wrap">{loading && <div className="loading-line"><LoaderCircle className="spin" size={16}/> Updating your workspace...</div>}{content}</div></main>
    {mobileNav && <button className="scrim" onClick={()=>setMobileNav(false)} aria-label="Close menu" />}{toast && <div className="toast">{toast}</div>}
  </div>;
}

function PageHeading({eyebrow,title,description,action}) { return <div className="page-heading"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>{action}</div>; }
function Dashboard({profile,jobs,applications,resume,setPage}) {
  const first = profile?.name?.split(" ")[0] || "Student";
  const selected = applications.filter(a=>["Shortlisted","Selected"].includes(a.status)).length;
  return <><PageHeading eyebrow="STUDENT OVERVIEW" title={`Good to see you, ${first} 👋`} description="Here is your career preparation snapshot. Keep building momentum." action={<button className="btn secondary" onClick={()=>setPage("My Profile")}><UserRound size={16}/> Complete profile</button>}/>
    <section className="welcome-banner"><div><span className="banner-tag"><Sparkles size={14}/> CAREERMATE AI ASSISTANT</span><h2>Your next opportunity starts with one smart step.</h2><p>Explore career paths, strengthen your resume and prepare for interviews with your AI career companion.</p><button className="btn light" onClick={()=>setPage("Career Guidance")}>Explore career guidance <ChevronRight size={16}/></button></div><div className="banner-art"><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><div className="orbit-core"><GraduationCap size={54}/></div><Sparkles className="spark s1"/><Sparkles className="spark s2"/></div></section>
    <div className="stats-grid"><Stat icon={BriefcaseBusiness} label="Applications" value={applications.length} note="Jobs you have applied to" color="purple"/><Stat icon={FileText} label="Resume score" value={resume?`${resume.score}/100`:"Not analysed"} note={resume?"Latest resume analysis":"Upload your resume to begin"} color="blue"/><Stat icon={Target} label="Shortlisted" value={selected} note="Shortlisted or selected" color="green"/><Stat icon={BriefcaseBusiness} label="Open opportunities" value={jobs.length} note="Available job listings" color="orange"/></div>
    <div className="content-grid"><section className="panel"><div className="panel-head"><div><h3>Recommended opportunities</h3><p>Latest roles available on CareerMate AI</p></div><button className="text-btn" onClick={()=>setPage("Find Jobs")}>View all <ChevronRight size={15}/></button></div>{jobs.slice(0,4).map(job=><div className="job-row" key={job._id}><div className="company-logo">{job.company?.[0]?.toUpperCase()||"C"}</div><div className="job-info"><b>{job.title}</b><span>{job.company} · {job.location}</span></div><span className="pill">{job.type}</span></div>)}{jobs.length===0&&<Empty text="No jobs have been added yet. Check again soon."/>}</section><section className="panel"><div className="panel-head"><div><h3>Your next steps</h3><p>Suggested actions for your career</p></div><Target className="panel-icon"/></div><div className="next-list"><Next icon={UserRound} title="Complete your profile" desc="Add your college, skills and career interests" onClick={()=>setPage("My Profile")}/><Next icon={FileText} title="Analyse your resume" desc="Get a score and actionable feedback" onClick={()=>setPage("Resume Analyzer")}/><Next icon={GraduationCap} title="Practise interviews" desc="Prepare technical and HR answers" onClick={()=>setPage("Interview Prep")}/><Next icon={MessageCircle} title="Ask CareerMate AI" desc="Get guidance for your next move" onClick={()=>setPage("AI Chatbot")}/></div></section></div>
    <section className="panel application-panel"><div className="panel-head"><div><h3>Recent applications</h3><p>Track your placement journey</p></div><button className="text-btn" onClick={()=>setPage("My Applications")}>All applications <ChevronRight size={15}/></button></div>{applications.slice(0,4).map(a=><div className="application-row" key={a._id}><div><b>{a.job?.title||"Job listing"}</b><span>{a.job?.company||"Company"}</span></div><Status status={a.status}/><small>{new Date(a.createdAt).toLocaleDateString()}</small></div>)}{applications.length===0&&<Empty text="Your job applications will appear here after you apply."/>}</section>
  </>;
}
function Stat({icon:Icon,label,value,note,color}) { return <div className="stat-card"><div className={`stat-icon ${color}`}><Icon size={20}/></div><span>{label}</span><strong>{value}</strong><small>{note}</small></div>; }
function Next({icon:Icon,title,desc,onClick}) { return <button className="next-item" onClick={onClick}><span className="next-icon"><Icon size={18}/></span><span><b>{title}</b><small>{desc}</small></span><ChevronRight size={17}/></button>; }
function Empty({text}) { return <div className="empty"><BookOpen size={25}/><p>{text}</p></div>; }
function Status({status}) { return <span className={`status ${String(status).toLowerCase().replaceAll(" ","-")}`}>{status}</span>; }

function ProfilePage({profile,onSave}) {
  const [form,setForm]=useState({name:"",phone:"",college:"",degree:"B.Tech",graduationYear:"",location:"",bio:"",skills:"",linkedin:"",github:""});
  const [busy,setBusy]=useState(false);
  useEffect(()=>{if(profile)setForm({...form,...profile,skills:(profile.skills||[]).join(", ")});},[profile?._id]);
  const change=e=>setForm({...form,[e.target.name]:e.target.value});
  const submit=async e=>{e.preventDefault();setBusy(true);try{await onSave({...form,skills:form.skills.split(",").map(s=>s.trim()).filter(Boolean)});}finally{setBusy(false);}};
  return <><PageHeading eyebrow="YOUR INFORMATION" title="Student profile" description="Keep your profile updated so your career recommendations are more relevant."/><form className="panel form-panel" onSubmit={submit}><div className="form-section-title"><div className="avatar large">{form.name?.[0]?.toUpperCase()||"S"}</div><div><h3>Personal and academic details</h3><p>Fields marked with * are required.</p></div></div><div className="form-grid"><Field label="Full name *" name="name" value={form.name} onChange={change} required/><Field label="Phone" name="phone" value={form.phone} onChange={change}/><Field label="Email" value={profile?.email||""} disabled/><Field label="College / University" name="college" value={form.college} onChange={change}/><Field label="Degree" name="degree" value={form.degree} onChange={change}/><Field label="Graduation year" name="graduationYear" value={form.graduationYear} onChange={change}/><Field label="Location" name="location" value={form.location} onChange={change}/><Field label="LinkedIn URL" name="linkedin" value={form.linkedin} onChange={change}/><Field label="GitHub URL" name="github" value={form.github} onChange={change}/><label className="field full-field">Skills (comma separated)<input name="skills" value={form.skills} onChange={change} placeholder="React, JavaScript, Node.js, MongoDB"/></label><label className="field full-field">Career summary<textarea name="bio" value={form.bio} onChange={change} rows="4" placeholder="Tell employers about your interests and goals."/></label></div><div className="form-actions"><button className="btn primary" disabled={busy}>{busy?"Saving...":"Save profile"}</button></div></form></>;
}
function Field({label,...props}) { return <label className="field">{label}<input {...props}/></label>; }

function JobsPage({jobs,applications,onApply}) {
  const [q,setQ]=useState("software developer fresher");
  const [location,setLocation]=useState("India");
  const [live,setLive]=useState([]);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("Search live openings from the external job provider.");
  const [searched,setSearched]=useState(false);
  const applied=new Set(applications.map(a=>a.job?._id));
  const searchLive=async e=>{e?.preventDefault();setBusy(true);setMessage("");setSearched(true);try{const {data}=await client.get("/jobs/live",{params:{q,location}});setLive(data.jobs||[]);setMessage(data.message||((data.jobs||[]).length?`Found ${(data.jobs||[]).length} live listings from ${data.source}.`:"No live jobs matched this search. Try a broader role or location."));}catch(err){setLive([]);setMessage(err.response?.data?.message||"Could not search live jobs. Please try again.");}finally{setBusy(false);}};
  const filtered=jobs.filter(j=>`${j.title} ${j.company} ${j.location} ${(j.skills||[]).join(" ")}`.toLowerCase().includes(q.toLowerCase()));
  return <><PageHeading eyebrow="EXPLORE OPPORTUNITIES" title="Find your next role" description="Search live external vacancies and opportunities published by your CareerMate admin."/><form className="job-search-form panel" onSubmit={searchLive}><div className="search-box"><Search size={18}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Role or skill, e.g. React developer fresher"/></div><div className="search-box"><input value={location} onChange={e=>setLocation(e.target.value)} placeholder="Location, e.g. Lucknow, India"/></div><button className="btn primary" disabled={busy||!q.trim()}>{busy?<LoaderCircle className="spin"/>:<Search size={16}/>} Search live jobs</button><p className="muted tiny">Live results depend on the configured job provider and its availability. Always verify details on the employer's application page.</p></form>
    {message&&<div className="job-status">{message}{!message.includes("not configured")?null:<span> Add a RapidAPI JSearch key in backend/.env to enable live listings.</span>}</div>}
    {live.length>0&&<><div className="section-subhead"><h3>Live job listings</h3><span className="pill">External opportunities</span></div><div className="job-cards">{live.map(job=><article className="panel job-card" key={job.id}><div className="job-card-top"><div className="company-logo big">{job.company?.[0]?.toUpperCase()||"J"}</div><span className="pill">{job.type}</span></div><h3>{job.title}</h3><p className="muted">{job.company} · {job.location}</p><p className="job-description">{job.description}</p><div className="job-card-bottom"><span>{job.salary} · {job.mode}</span>{job.applyUrl?<a className="btn primary small" href={job.applyUrl} target="_blank" rel="noreferrer">View & apply ↗</a>:<span>Application link unavailable</span>}</div><small className="muted">Source: {job.source}{job.postedAt?` · Posted ${new Date(job.postedAt).toLocaleDateString()}`:""}</small></article>)}</div></>}
    <div className="section-subhead"><h3>CareerMate opportunities</h3><span className="muted">{filtered.length} saved listings</span></div><div className="job-cards">{filtered.map(job=><article className="panel job-card" key={job._id}><div className="job-card-top"><div className="company-logo big">{job.company?.[0]?.toUpperCase()}</div><span className="pill">{job.type}</span></div><h3>{job.title}</h3><p className="muted">{job.company} · {job.location}</p><p className="job-description">{job.description}</p><div className="skill-tags">{(job.skills||[]).map(s=><span key={s}>{s}</span>)}</div><div className="job-card-bottom"><span>{job.salary||"Salary not disclosed"} · {job.mode}</span><button className="btn primary small" disabled={applied.has(job._id)} onClick={()=>onApply(job._id)}>{applied.has(job._id)?"Applied":"Apply now"}</button></div></article>)}</div>{filtered.length===0&&<Empty text="No admin-published jobs match this search. Try live job search above."/>}</>;
}

function ApplicationsPage({applications}) { return <><PageHeading eyebrow="PLACEMENT TRACKER" title="My applications" description="Monitor the status of every job application."/><section className="panel">{applications.length?applications.map(a=><div className="application-row" key={a._id}><div><b>{a.job?.title||"Job"}</b><span>{a.job?.company||"Company"} · {a.job?.location||""}</span></div><Status status={a.status}/><small>{new Date(a.createdAt).toLocaleDateString()}</small></div>):<Empty text="You have not applied to any jobs yet. Visit Find Jobs to get started."/>}</section></>; }

function ResumePage({resume,onAnalyzed}) {
  const [file,setFile]=useState(null); const [busy,setBusy]=useState(false); const [error,setError]=useState("");
  const submit=async e=>{e.preventDefault();if(!file)return;setBusy(true);setError("");try{const body=new FormData();body.append("resume",file);const {data}=await client.post("/resume/analyze",body,{headers:{"Content-Type":"multipart/form-data"}});onAnalyzed(data.resume);setFile(null);}catch(err){setError(err.response?.data?.message||"Resume analysis failed.");}finally{setBusy(false);}};
  return <><PageHeading eyebrow="SMART RESUME REVIEW" title="Resume analyzer" description="Upload a text-based PDF resume to receive a checklist score and improvement suggestions."/><div className="content-grid"><section className="panel"><div className="panel-head"><div><h3>Upload your resume</h3><p>PDF only · Maximum 5 MB</p></div><FileText className="panel-icon"/></div><form onSubmit={submit}><label className="upload-zone"><Upload size={30}/><b>{file?file.name:"Choose your PDF resume"}</b><span>Click to browse your computer</span><input type="file" accept="application/pdf,.pdf" onChange={e=>setFile(e.target.files?.[0]||null)}/></label>{error&&<div className="error">{error}</div>}<button className="btn primary full" disabled={!file||busy}>{busy?"Analysing...":"Analyse resume"}</button></form><p className="muted tiny">Your PDF is processed by the backend for text extraction. Do not upload documents containing sensitive personal information you do not want processed.</p></section><section className="panel"><h3>Latest analysis</h3>{resume?<><div className="score-ring" style={{"--score":`${resume.score}%`}}><div><strong>{resume.score}</strong><small>/ 100</small></div></div><p className="score-caption">{resume.filename}</p><h4>Improvement suggestions</h4><ul className="feedback-list">{(resume.feedback||[]).map((f,i)=><li key={i}>{f}</li>)}</ul></>:<Empty text="Your resume score and feedback will appear here after analysis."/>}</section></div></>;
}

function AIPage({type,profile}) {
  const career=type==="career";
  const [result,setResult]=useState(""); const [busy,setBusy]=useState(false);
  const [role,setRole]=useState("MERN Stack Developer"); const [level,setLevel]=useState("Fresher");
  const [skills,setSkills]=useState((profile?.skills||[]).join(", ")||"HTML, CSS, JavaScript, React, Node.js, MongoDB");
  const [difficulty,setDifficulty]=useState("Mixed"); const [count,setCount]=useState("15");
  const [interest,setInterest]=useState(profile?.bio||"Web development"); const [goal,setGoal]=useState("Get a fresher developer job or internship"); const [location,setLocation]=useState(profile?.location||"India");
  const [mode,setMode]=useState("text"); const [questions,setQuestions]=useState([]); const [current,setCurrent]=useState(0); const [answer,setAnswer]=useState(""); const [feedback,setFeedback]=useState(""); const [voiceStatus,setVoiceStatus]=useState("");
  const run=async()=>{setBusy(true);setResult("");setQuestions([]);try{const payload=career?{skills,interest,goal,location,education:profile?.degree||"B.Tech student"}:{role,level,skills,difficulty,count:Number(count)};const {data}=await client.post(career?"/ai/career":"/ai/interview",payload);setResult(data.text+(data.aiPowered?"\n\n— Generated with Gemini AI":"\n\n— Basic guidance mode. Check backend/.env and configure a valid GEMINI_API_KEY for personalized AI."));if(!career){const lines=data.text.split(/\n(?=\s*\d+[.)])/).filter(x=>/^\s*\d+[.)]/.test(x));setQuestions(lines);setCurrent(0);}}catch(e){setResult(e.response?.data?.message||"Could not generate content.");}finally{setBusy(false);}};
  const speak=text=>{if(!("speechSynthesis" in window)){setVoiceStatus("Speech output is not supported in this browser.");return;}window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(text);utterance.lang="en-IN";window.speechSynthesis.speak(utterance);};
  const startListening=()=>{const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SpeechRecognition){setVoiceStatus("Speech recognition is not available in this browser. Try Microsoft Edge or Chrome, or use text mode.");return;}const recognition=new SpeechRecognition();recognition.lang="en-IN";recognition.interimResults=false;recognition.maxAlternatives=1;recognition.onstart=()=>setVoiceStatus("Listening… speak your answer.");recognition.onerror=()=>setVoiceStatus("Microphone error. Allow microphone access and try again.");recognition.onresult=e=>{setAnswer(e.results[0][0].transcript);setVoiceStatus("Answer captured. You can edit it before submitting.");};recognition.onend=()=>{};recognition.start();};
  const evaluate=async()=>{if(!questions[current]||!answer.trim())return;setBusy(true);setFeedback("");try{const {data}=await client.post("/ai/interview/evaluate",{role,question:questions[current],answer});setFeedback(data.text+(data.aiPowered?"":"\n\n(Basic feedback mode — configure Gemini API for AI evaluation.)"));}catch(e){setFeedback(e.response?.data?.message||"Could not evaluate this answer.");}finally{setBusy(false);}};
  const currentQuestion=questions[current]?.replace(/^\s*\d+[.)]\s*/,"")||"";
  return <><PageHeading eyebrow={career?"PERSONALISED CAREER PLANNING":"PLACEMENT PRACTICE"} title={career?"AI career guidance":"Interview preparation"} description={career?"Build a practical career plan from your current skills, interests and target role.":"Prepare with skill-wise questions, model answers and a voice-enabled mock interview."}/><section className="panel ai-panel"><div className="ai-icon"><Sparkles/></div>
    {career?<><div className="form-grid"><label className="field full-field">Your current skills<input value={skills} onChange={e=>setSkills(e.target.value)} placeholder="HTML, CSS, JavaScript, React..."/></label><label className="field">Career interest<input value={interest} onChange={e=>setInterest(e.target.value)} placeholder="Frontend / Backend / Data science"/></label><label className="field">Career goal<input value={goal} onChange={e=>setGoal(e.target.value)}/></label><label className="field">Preferred job location<input value={location} onChange={e=>setLocation(e.target.value)}/></label></div><button className="btn primary" onClick={run} disabled={busy||!skills.trim()}>{busy?<LoaderCircle className="spin"/>:<Sparkles size={16}/>} Generate personalized career plan</button></>
    :<><div className="form-grid"><label className="field">Target role<input value={role} onChange={e=>setRole(e.target.value)}/></label><label className="field">Experience level<select value={level} onChange={e=>setLevel(e.target.value)}><option>Fresher</option><option>Intern</option><option>1-2 years</option><option>Experienced</option></select></label><label className="field full-field">Skills / languages (comma separated)<input value={skills} onChange={e=>setSkills(e.target.value)} placeholder="HTML, CSS, JavaScript, React, Java..."/></label><label className="field">Difficulty<select value={difficulty} onChange={e=>setDifficulty(e.target.value)}><option>Mixed</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select></label><label className="field">Number of questions<select value={count} onChange={e=>setCount(e.target.value)}><option value="10">10 questions</option><option value="15">15 questions</option><option value="20">20 questions</option><option value="30">30 questions</option></select></label></div><div className="mode-switch"><button type="button" className={mode==="text"?"selected":""} onClick={()=>setMode("text")}>Text question bank</button><button type="button" className={mode==="voice"?"selected":""} onClick={()=>setMode("voice")}>Voice mock interview</button></div><button className="btn primary" onClick={run} disabled={busy||!skills.trim()}>{busy?<LoaderCircle className="spin"/>:<Sparkles size={16}/>} Generate interview questions</button></>}
    {result&&<div className="ai-result"><div className="result-heading"><b>{career?"Your career roadmap":"Interview questions and answers"}</b><button className="text-btn" onClick={()=>navigator.clipboard?.writeText(result)}>Copy response</button></div><pre>{result}</pre></div>}
    {!career&&questions.length>0&&<div className="mock-interview panel"><div className="result-heading"><b>Practice interview · Question {current+1} of {questions.length}</b><span className="pill">{mode==="voice"?"Voice mode":"Text mode"}</span></div><h3>{currentQuestion}</h3>{mode==="voice"&&<div className="voice-actions"><button className="btn secondary" onClick={()=>speak(currentQuestion)}>🔊 Speak question</button><button className="btn secondary" onClick={startListening}>🎙 Answer by voice</button></div>}<label className="field">Your answer<textarea rows="5" value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Write your answer here, or use Answer by voice…"/></label>{voiceStatus&&<p className="muted tiny">{voiceStatus}</p>}<div className="voice-actions"><button className="btn primary" onClick={evaluate} disabled={busy||!answer.trim()}>{busy?"Evaluating…":"Evaluate my answer"}</button><button className="btn secondary" onClick={()=>{setAnswer("");setFeedback("");setCurrent(c=>(c+1)%questions.length);}}>Next question</button></div>{feedback&&<div className="ai-result"><b>Interviewer feedback</b><pre>{feedback}</pre></div>}</div>}
    {!career&&mode==="voice"&&<p className="muted tiny">Voice mode uses your browser's speech recognition and speech synthesis. Allow microphone permission. For best support, use Microsoft Edge or Chrome. It is a voice-enabled practice mode, not a continuous human-like live call.</p>}
  </section></>;
}

function ChatPage() {
  const [messages,setMessages]=useState([{role:"assistant",text:"Hi! I am CareerMate AI. Ask me about career paths, skills, resumes, projects or placement interviews."}]); const [input,setInput]=useState(""); const [busy,setBusy]=useState(false);
  const send=async e=>{e.preventDefault();const message=input.trim();if(!message||busy)return;setMessages(m=>[...m,{role:"user",text:message}]);setInput("");setBusy(true);try{const {data}=await client.post("/ai/chat",{message});setMessages(m=>[...m,{role:"assistant",text:data.text+(data.aiPowered?"":"\n\n(Basic guidance mode: configure Gemini API for AI responses.)")}]);}catch(err){setMessages(m=>[...m,{role:"assistant",text:err.response?.data?.message||"I could not respond. Please try again."}]);}finally{setBusy(false);}};
  return <><PageHeading eyebrow="YOUR CAREER COMPANION" title="Ask CareerMate AI" description="Get help with career decisions, skills, resumes and placement preparation."/><section className="panel chat-panel"><div className="chat-messages">{messages.map((m,i)=><div className={`chat-message ${m.role}`} key={i}><div className="chat-avatar">{m.role==="assistant"?<Sparkles size={16}/>:<UserRound size={16}/>}</div><div className="chat-bubble">{m.text}</div></div>)}{busy&&<div className="muted">CareerMate is thinking...</div>}</div><form className="chat-form" onSubmit={send}><input value={input} onChange={e=>setInput(e.target.value)} placeholder="Ask a career question..." /><button className="btn primary" disabled={busy||!input.trim()}><Send size={17}/></button></form></section></>;
}

function AdminPage({jobs,applications,refresh,notify}) {
  const [form,setForm]=useState({title:"",company:"",location:"",type:"Full-time",mode:"On-site",salary:"",description:"",skills:""});
  const [busy,setBusy]=useState(false);
  const create=async e=>{e.preventDefault();setBusy(true);try{await client.post("/jobs",{...form,skills:form.skills.split(",").map(s=>s.trim()).filter(Boolean)});setForm({title:"",company:"",location:"",type:"Full-time",mode:"On-site",salary:"",description:"",skills:""});notify("Job published.");refresh();}catch(err){notify(err.response?.data?.message||"Could not publish job.");}finally{setBusy(false);}};
  const update=async(id,status)=>{try{await client.patch(`/applications/${id}/status`,{status});notify("Application status updated.");refresh();}catch(e){notify("Could not update status.");}};
  const remove=async id=>{if(!confirm("Delete this job listing?"))return;try{await client.delete(`/jobs/${id}`);notify("Job deleted.");refresh();}catch{notify("Could not delete job.");}};
  return <><PageHeading eyebrow="ADMINISTRATION" title="Admin control panel" description="Publish opportunities and manage student applications."/><div className="stats-grid"><Stat icon={Users} label="Applications" value={applications.length} note="All student applications" color="purple"/><Stat icon={BriefcaseBusiness} label="Job listings" value={jobs.length} note="Published opportunities" color="blue"/><Stat icon={BarChart3} label="Shortlisted" value={applications.filter(a=>a.status==="Shortlisted").length} note="Candidates shortlisted" color="green"/><Stat icon={Clock3} label="Under review" value={applications.filter(a=>a.status==="Under Review").length} note="Applications in review" color="orange"/></div><div className="content-grid admin-grid"><form className="panel" onSubmit={create}><h3>Publish a new job</h3><p className="muted">Add an opportunity for students.</p><div className="admin-form"><Field label="Job title *" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required/><Field label="Company *" value={form.company} onChange={e=>setForm({...form,company:e.target.value})} required/><Field label="Location" value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/><Field label="Salary" value={form.salary} onChange={e=>setForm({...form,salary:e.target.value})}/><label className="field">Job description *<textarea rows="4" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} required/></label><Field label="Skills (comma separated)" value={form.skills} onChange={e=>setForm({...form,skills:e.target.value})}/><button className="btn primary" disabled={busy}><Plus size={16}/> Publish job</button></div></form><section className="panel"><h3>Manage job listings</h3>{jobs.map(j=><div className="admin-job" key={j._id}><div><b>{j.title}</b><small>{j.company}</small></div><button className="icon-btn danger-text" onClick={()=>remove(j._id)} title="Delete job"><Trash2 size={17}/></button></div>)}{!jobs.length&&<Empty text="No jobs published yet."/>}</section></div><section className="panel application-panel"><div className="panel-head"><div><h3>Student applications</h3><p>Update the status as candidates progress.</p></div></div>{applications.map(a=><div className="admin-app" key={a._id}><div><b>{a.student?.name||"Student"}</b><span>{a.job?.title||"Job"} · {a.student?.email||""}</span></div><select value={a.status} onChange={e=>update(a._id,e.target.value)}><option>Applied</option><option>Under Review</option><option>Shortlisted</option><option>Rejected</option><option>Selected</option></select></div>)}{!applications.length&&<Empty text="Student applications will appear here."/>}</section></>;
}

export default App;
