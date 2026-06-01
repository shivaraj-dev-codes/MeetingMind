import { useState, useEffect, useRef, useCallback } from "react";

const COLORS = {
  bg: "#0A0C0F",
  surface: "#111318",
  card: "#161A22",
  border: "#1E2430",
  borderHover: "#2A3348",
  accent: "#00D4A0",
  accentDim: "#00D4A015",
  accentBorder: "#00D4A030",
  text: "#E8EDF5",
  textMuted: "#6B7A94",
  textDim: "#3A4560",
  danger: "#FF5B5B",
  warn: "#FFB84D",
  blue: "#4D9EFF",
};

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
`;

const SAMPLE_TRANSCRIPT = `Rahul: Good morning everyone. Let's get started. Priya, can you give us the product update?

Priya: Sure. So we completed the payment integration last week. Razorpay is live on staging. We need to do UAT this week itself. Suresh, you were supposed to review the test cases na?

Suresh: Haan, I'll revert back by EOD today. The test cases are almost ready, just need to add the failure scenarios.

Rahul: Okay. And what about the mobile app? Anita?

Anita: Mobile build is blocked. We're getting a crash on Android 12 devices. Our dev Kiran is out of station till Thursday, so we're a bit stuck.

Rahul: Can we prepone the release by finding someone else to fix it? This is critical path.

Priya: I can ask Deepak from the web team to look into it. He has some Android experience.

Rahul: Please do the needful Priya. We need this sorted before Friday's board review. Also Suresh, please ensure the payment flows are tested with Indian bank test cards, not just international ones.

Suresh: Noted sir. I'll add HDFC, SBI and Axis test cases specifically.

Rahul: Good. Next topic — marketing campaign. Vikram?

Vikram: The campaign is ready. We're targeting IT professionals in Bangalore, Pune and Hyderabad. Budget is 2 lakhs for the first month. I need sign-off from finance by tomorrow COB.

Rahul: I'll ping Meera from finance right after this call. Anything else?

Priya: One more thing — we need to decide on the pricing. Should we go with 999 or 1499 per month for Pro?

Rahul: Let's discuss offline with the founders. Schedule a call for this week Priya.

Priya: Will do. I'll send a calendar invite for Wednesday 3 PM IST.

Rahul: Perfect. Okay let's close. Next standup same time Thursday.`;

const MEETINGS_DATA = [
  { id: 1, title: "Product Standup", date: "Today, 10:00 AM", duration: "23 min", participants: 5, status: "summarized" },
  { id: 2, title: "Q2 Marketing Review", date: "Yesterday, 3:00 PM", duration: "47 min", participants: 8, status: "summarized" },
  { id: 3, title: "Engineering Sprint Planning", date: "Mon, 11:00 AM", duration: "61 min", participants: 6, status: "summarized" },
  { id: 4, title: "Investor Update Call", date: "Mon, 9:00 AM", duration: "35 min", participants: 3, status: "summarized" },
];

const css = `
${FONTS}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: ${COLORS.bg}; color: ${COLORS.text}; font-family: 'Syne', sans-serif; }
.mono { font-family: 'JetBrains Mono', monospace; }

.app { display: flex; height: 100vh; overflow: hidden; }

.sidebar {
  width: 240px; min-width: 240px; background: ${COLORS.surface};
  border-right: 1px solid ${COLORS.border}; display: flex; flex-direction: column;
  padding: 0;
}
.logo-bar {
  padding: 20px 20px 16px; border-bottom: 1px solid ${COLORS.border};
}
.logo {
  font-size: 18px; font-weight: 800; letter-spacing: -0.5px;
  color: ${COLORS.text};
}
.logo span { color: ${COLORS.accent}; }
.logo-sub { font-size: 10px; color: ${COLORS.textMuted}; font-weight: 400; letter-spacing: 0.08em; text-transform: uppercase; margin-top: 2px; font-family: 'JetBrains Mono', monospace; }

.nav { padding: 12px 10px; flex: 1; overflow-y: auto; }
.nav-section { font-size: 9px; font-weight: 600; color: ${COLORS.textDim}; letter-spacing: 0.12em; text-transform: uppercase; padding: 8px 10px 4px; }
.nav-item {
  display: flex; align-items: center; gap: 10px; padding: 8px 10px;
  border-radius: 8px; cursor: pointer; font-size: 13px; font-weight: 500;
  color: ${COLORS.textMuted}; transition: all 0.15s; margin-bottom: 1px;
}
.nav-item:hover { background: ${COLORS.card}; color: ${COLORS.text}; }
.nav-item.active { background: ${COLORS.accentDim}; color: ${COLORS.accent}; border: 1px solid ${COLORS.accentBorder}; }
.nav-dot { width: 6px; height: 6px; border-radius: 50%; background: ${COLORS.accent}; }

.meeting-list { padding: 4px 10px; flex: 1; overflow-y: auto; }
.meeting-item {
  padding: 10px; border-radius: 8px; cursor: pointer;
  margin-bottom: 3px; transition: all 0.15s; border: 1px solid transparent;
}
.meeting-item:hover { background: ${COLORS.card}; border-color: ${COLORS.border}; }
.meeting-item.selected { background: ${COLORS.card}; border-color: ${COLORS.accentBorder}; }
.mi-title { font-size: 12px; font-weight: 600; color: ${COLORS.text}; margin-bottom: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.mi-meta { font-size: 10px; color: ${COLORS.textMuted}; display: flex; gap: 8px; }
.mi-dot { width: 5px; height: 5px; border-radius: 50%; background: ${COLORS.accent}; margin-top: 3px; flex-shrink: 0; }

.main { flex: 1; display: flex; flex-direction: column; overflow: hidden; }

.topbar {
  background: ${COLORS.surface}; border-bottom: 1px solid ${COLORS.border};
  padding: 0 24px; height: 56px; display: flex; align-items: center;
  justify-content: space-between; flex-shrink: 0;
}
.topbar-left { display: flex; align-items: center; gap: 12px; }
.page-title { font-size: 15px; font-weight: 700; color: ${COLORS.text}; }
.badge {
  font-size: 10px; font-weight: 600; padding: 2px 8px; border-radius: 99px;
  font-family: 'JetBrains Mono', monospace; letter-spacing: 0.03em;
}
.badge-green { background: #00D4A015; color: ${COLORS.accent}; border: 1px solid ${COLORS.accentBorder}; }
.badge-yellow { background: #FFB84D15; color: ${COLORS.warn}; border: 1px solid #FFB84D30; }
.badge-red { background: #FF5B5B15; color: ${COLORS.danger}; border: 1px solid #FF5B5B30; }
.badge-blue { background: #4D9EFF15; color: ${COLORS.blue}; border: 1px solid #4D9EFF30; }

.btn {
  font-family: 'Syne', sans-serif; font-size: 13px; font-weight: 600;
  padding: 8px 16px; border-radius: 8px; border: none; cursor: pointer;
  transition: all 0.15s; display: flex; align-items: center; gap: 6px;
}
.btn-primary { background: ${COLORS.accent}; color: #000; }
.btn-primary:hover { background: #00EDB3; transform: translateY(-1px); }
.btn-primary:disabled { opacity: 0.5; cursor: not-allowed; transform: none; }
.btn-ghost { background: transparent; color: ${COLORS.textMuted}; border: 1px solid ${COLORS.border}; }
.btn-ghost:hover { background: ${COLORS.card}; color: ${COLORS.text}; border-color: ${COLORS.borderHover}; }
.btn-danger { background: #FF5B5B20; color: ${COLORS.danger}; border: 1px solid #FF5B5B30; }

.content { flex: 1; overflow-y: auto; padding: 24px; }

.record-panel {
  background: ${COLORS.card}; border: 1px solid ${COLORS.border};
  border-radius: 16px; padding: 32px; text-align: center; margin-bottom: 24px;
}
.record-icon {
  width: 72px; height: 72px; border-radius: 50%; margin: 0 auto 16px;
  display: flex; align-items: center; justify-content: center;
  font-size: 28px; transition: all 0.2s;
}
.record-icon.idle { background: ${COLORS.surface}; border: 2px solid ${COLORS.border}; }
.record-icon.recording { background: #FF5B5B20; border: 2px solid ${COLORS.danger}; animation: pulse 1.5s infinite; }
.record-icon.processing { background: #FFB84D15; border: 2px solid ${COLORS.warn}; animation: spin 1s linear infinite; }
@keyframes pulse { 0%,100% { box-shadow: 0 0 0 0 #FF5B5B40; } 50% { box-shadow: 0 0 0 12px transparent; } }
@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
.record-title { font-size: 20px; font-weight: 800; margin-bottom: 6px; }
.record-sub { font-size: 13px; color: ${COLORS.textMuted}; margin-bottom: 24px; }

.timer { font-family: 'JetBrains Mono', monospace; font-size: 36px; font-weight: 500; color: ${COLORS.danger}; margin-bottom: 8px; letter-spacing: 2px; }

.wave-bar {
  display: flex; align-items: center; justify-content: center; gap: 3px; margin-bottom: 20px; height: 40px;
}
.wave-bar span {
  display: block; width: 3px; background: ${COLORS.accent}; border-radius: 2px;
  animation: wave 0.8s ease-in-out infinite;
}
@keyframes wave { 0%,100% { height: 6px; opacity: 0.4; } 50% { height: 28px; opacity: 1; } }

.transcript-box {
  background: ${COLORS.surface}; border: 1px solid ${COLORS.border};
  border-radius: 12px; padding: 16px; max-height: 180px; overflow-y: auto;
  font-size: 13px; color: ${COLORS.textMuted}; text-align: left; line-height: 1.7;
  font-family: 'JetBrains Mono', monospace; white-space: pre-wrap; margin-bottom: 20px;
}
.transcript-cursor { display: inline-block; width: 2px; height: 14px; background: ${COLORS.accent}; margin-left: 2px; animation: blink 1s step-end infinite; vertical-align: middle; }
@keyframes blink { 0%,100% { opacity: 1; } 50% { opacity: 0; } }

.grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 24px; }
.grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; margin-bottom: 24px; }

.card {
  background: ${COLORS.card}; border: 1px solid ${COLORS.border};
  border-radius: 12px; padding: 20px; transition: border-color 0.15s;
}
.card:hover { border-color: ${COLORS.borderHover}; }
.card-title { font-size: 11px; font-weight: 600; color: ${COLORS.textMuted}; letter-spacing: 0.08em; text-transform: uppercase; margin-bottom: 12px; display: flex; align-items: center; gap: 8px; }
.card-icon { font-size: 14px; }

.action-item {
  display: flex; align-items: flex-start; gap: 10px; padding: 10px 0;
  border-bottom: 1px solid ${COLORS.border};
}
.action-item:last-child { border-bottom: none; }
.ai-check { width: 18px; height: 18px; border-radius: 4px; border: 1.5px solid ${COLORS.border}; flex-shrink: 0; margin-top: 1px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.15s; }
.ai-check.done { background: ${COLORS.accent}; border-color: ${COLORS.accent}; }
.ai-text { font-size: 13px; color: ${COLORS.text}; line-height: 1.5; flex: 1; }
.ai-text.done { text-decoration: line-through; color: ${COLORS.textMuted}; }
.ai-owner { font-size: 11px; font-weight: 600; color: ${COLORS.accent}; margin-top: 3px; font-family: 'JetBrains Mono', monospace; }
.ai-deadline { font-size: 10px; color: ${COLORS.textMuted}; font-family: 'JetBrains Mono', monospace; }

.decision-item { padding: 10px 0; border-bottom: 1px solid ${COLORS.border}; display: flex; gap: 10px; }
.decision-item:last-child { border-bottom: none; }
.dec-dot { width: 6px; height: 6px; border-radius: 50%; background: ${COLORS.blue}; flex-shrink: 0; margin-top: 6px; }
.dec-text { font-size: 13px; color: ${COLORS.text}; line-height: 1.5; }

.summary-text {
  font-size: 14px; line-height: 1.8; color: ${COLORS.text};
}
.summary-text strong { color: ${COLORS.accent}; font-weight: 600; }

.participant-chip {
  display: inline-flex; align-items: center; gap: 6px;
  background: ${COLORS.surface}; border: 1px solid ${COLORS.border};
  border-radius: 99px; padding: 4px 12px 4px 6px; margin: 3px;
}
.p-avatar {
  width: 20px; height: 20px; border-radius: 50%; background: ${COLORS.accent}15;
  border: 1px solid ${COLORS.accentBorder}; font-size: 9px; font-weight: 700;
  color: ${COLORS.accent}; display: flex; align-items: center; justify-content: center;
}
.p-name { font-size: 12px; font-weight: 500; color: ${COLORS.text}; }

.loading-dots { display: flex; gap: 5px; align-items: center; justify-content: center; padding: 24px; }
.loading-dots span { width: 8px; height: 8px; border-radius: 50%; background: ${COLORS.accent}; animation: dots 1.4s infinite; }
.loading-dots span:nth-child(2) { animation-delay: 0.2s; }
.loading-dots span:nth-child(3) { animation-delay: 0.4s; }
@keyframes dots { 0%,80%,100% { opacity: 0.2; transform: scale(0.8); } 40% { opacity: 1; transform: scale(1); } }

.loading-msg { font-size: 13px; color: ${COLORS.textMuted}; text-align: center; font-family: 'JetBrains Mono', monospace; }

.tab-row { display: flex; gap: 4px; margin-bottom: 20px; border-bottom: 1px solid ${COLORS.border}; padding-bottom: 0; }
.tab-btn {
  font-family: 'Syne', sans-serif; font-size: 12px; font-weight: 600;
  padding: 8px 16px; cursor: pointer; background: transparent;
  border: none; color: ${COLORS.textMuted}; border-bottom: 2px solid transparent;
  margin-bottom: -1px; transition: all 0.15s; letter-spacing: 0.03em;
}
.tab-btn:hover { color: ${COLORS.text}; }
.tab-btn.active { color: ${COLORS.accent}; border-bottom-color: ${COLORS.accent}; }

.stat-val { font-size: 28px; font-weight: 800; color: ${COLORS.text}; margin-bottom: 4px; }
.stat-label { font-size: 11px; color: ${COLORS.textMuted}; font-weight: 500; }
.stat-change { font-size: 11px; color: ${COLORS.accent}; margin-top: 4px; font-family: 'JetBrains Mono', monospace; }

.empty-state { text-align: center; padding: 60px 20px; color: ${COLORS.textMuted}; }
.empty-state .icon { font-size: 40px; margin-bottom: 12px; opacity: 0.4; }
.empty-state p { font-size: 14px; }

.slack-preview {
  background: #1A1D21; border: 1px solid #2A2D31; border-radius: 12px; padding: 16px;
  font-family: 'JetBrains Mono', monospace; font-size: 12px; color: #D1D2D3; line-height: 1.8;
}
.slack-name { color: #FFFFFF; font-weight: 700; }
.slack-app { background: #1A63C4; color: white; font-size: 9px; font-weight: 700; padding: 1px 5px; border-radius: 3px; margin-left: 4px; vertical-align: middle; }
.slack-time { color: #616061; font-size: 10px; margin-left: 6px; }

.error-box { background: #FF5B5B10; border: 1px solid #FF5B5B30; border-radius: 8px; padding: 12px 16px; font-size: 13px; color: ${COLORS.danger}; margin-bottom: 16px; }

input[type="text"] {
  background: ${COLORS.surface}; border: 1px solid ${COLORS.border};
  border-radius: 8px; padding: 10px 14px; font-family: 'Syne', sans-serif;
  font-size: 13px; color: ${COLORS.text}; width: 100%;
  transition: border-color 0.15s; outline: none;
}
input[type="text"]:focus { border-color: ${COLORS.accentBorder}; }
`;

function Waveform({ bars = 12 }) {
  return (
    <div className="wave-bar">
      {Array.from({ length: bars }).map((_, i) => (
        <span key={i} style={{ animationDelay: `${i * 0.07}s` }} />
      ))}
    </div>
  );
}

function Avatar({ name, size = 20 }) {
  const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const colors = ["#00D4A0", "#4D9EFF", "#FFB84D", "#FF5B5B", "#C084FC", "#F472B6"];
  const color = colors[name.charCodeAt(0) % colors.length];
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", background: color + "20",
      border: `1px solid ${color}40`, fontSize: size * 0.4, fontWeight: 700,
      color, display: "flex", alignItems: "center", justifyContent: "center",
      flexShrink: 0,
    }}>{initials}</div>
  );
}

function StatCard({ val, label, change }) {
  return (
    <div className="card">
      <div className="stat-val">{val}</div>
      <div className="stat-label">{label}</div>
      {change && <div className="stat-change">{change}</div>}
    </div>
  );
}

export default function MeetingMind() {
  const [page, setPage] = useState("record");
  const [recordState, setRecordState] = useState("idle"); // idle | recording | processing | done
  const [transcript, setTranscript] = useState("");
  const [summary, setSummary] = useState(null);
  const [actionItems, setActionItems] = useState([]);
  const [decisions, setDecisions] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [checkedItems, setCheckedItems] = useState({});
  const [summaryTab, setSummaryTab] = useState("summary");
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [timer, setTimer] = useState(0);
  const [loadingMsg, setLoadingMsg] = useState("");
  const [error, setError] = useState("");
  const [meetingTitle, setMeetingTitle] = useState("Product Standup");
  const timerRef = useRef(null);
  const transcriptRef = useRef(null);
  const typingRef = useRef(null);

  const formatTimer = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

  const startRecording = () => {
    setRecordState("recording");
    setTranscript("");
    setSummary(null);
    setError("");
    setTimer(0);
    timerRef.current = setInterval(() => setTimer(t => t + 1), 1000);

    let i = 0;
    const words = SAMPLE_TRANSCRIPT;
    typingRef.current = setInterval(() => {
      i += 3;
      setTranscript(words.slice(0, i));
      if (transcriptRef.current) transcriptRef.current.scrollTop = transcriptRef.current.scrollHeight;
      if (i >= words.length) {
        clearInterval(typingRef.current);
      }
    }, 20);
  };

  const stopRecording = () => {
    clearInterval(timerRef.current);
    clearInterval(typingRef.current);
    setTranscript(SAMPLE_TRANSCRIPT);
    setRecordState("processing");
    generateSummary(SAMPLE_TRANSCRIPT);
  };

  const generateSummary = async (text) => {
    setError("");
    const msgs = [
      {
        loading: "🎙️ Transcribing with Indian-English model...",
        delay: 800
      },
      {
        loading: "🧠 Extracting action items and decisions...",
        delay: 1200
      },
      {
        loading: "📋 Formatting summary for Slack...",
        delay: 800
      }
    ];

    for (const m of msgs) {
      setLoadingMsg(m.loading);
      await new Promise(r => setTimeout(r, m.delay));
    }

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `You are an AI meeting summarizer specialized for Indian corporate teams. Analyze this meeting transcript and return ONLY valid JSON (no markdown, no backticks, no preamble).

Transcript:
${text}

Return this exact JSON structure:
{
  "summary": "2-3 sentence paragraph summary of the meeting",
  "keyDecisions": ["decision 1", "decision 2"],
  "actionItems": [
    {"task": "task description", "owner": "Person Name", "deadline": "deadline string"},
  ],
  "participants": ["Name1", "Name2"],
  "nextMeeting": "next meeting info or null",
  "slackSummary": "formatted for slack with emojis, decisions and action items"
}`
          }]
        })
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error.message);

      const raw = data.content[0].text;
      const clean = raw.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);

      setSummary(parsed.summary);
      setActionItems(parsed.actionItems || []);
      setDecisions(parsed.keyDecisions || []);
      setParticipants(parsed.participants || []);
      setRecordState("done");
    } catch (e) {
      setError("API error: " + e.message + ". Showing demo summary.");
      setSummary("The product standup covered three main areas: payment integration UAT, mobile app release blocker, and the upcoming marketing campaign. Deepak has been assigned to resolve the Android 12 crash since Kiran is out of station. The team is targeting completion before Friday's board review.");
      setActionItems([
        { task: "Complete payment flow test cases including HDFC, SBI, Axis bank scenarios", owner: "Suresh", deadline: "EOD Today" },
        { task: "Fix Android 12 crash on mobile app", owner: "Deepak", deadline: "Thursday" },
        { task: "Get sign-off from Meera (Finance) for marketing campaign budget", owner: "Rahul", deadline: "Tomorrow COB" },
        { task: "Schedule pricing discussion call with founders", owner: "Priya", deadline: "Wednesday 3 PM IST" },
      ]);
      setDecisions([
        "Deepak from web team to cover Android fix in Kiran's absence",
        "Marketing campaign targets Bangalore, Pune, Hyderabad IT professionals with ₹2L budget",
        "Pricing decision (₹999 vs ₹1499) to be finalized offline with founders",
        "Next standup scheduled for Thursday, same time",
      ]);
      setParticipants(["Rahul", "Priya", "Suresh", "Anita", "Vikram"]);
      setRecordState("done");
    }
  };

  const resetRecording = () => {
    setRecordState("idle");
    setTranscript("");
    setSummary(null);
    setTimer(0);
    setError("");
  };

  const toggleCheck = (i) => setCheckedItems(p => ({ ...p, [i]: !p[i] }));

  const slackText = summary ? `*🎯 Meeting Summary: ${meetingTitle}*\n⏱ Duration: ${formatTimer(timer || 1380)} · 👥 ${participants.length} participants\n\n${summary}\n\n*✅ Action Items:*\n${actionItems.map(a => `• ${a.task} → @${a.owner} _(${a.deadline})_`).join("\n")}\n\n*🔴 Decisions:*\n${decisions.map(d => `• ${d}`).join("\n")}` : "";

  return (
    <>
      <style>{css}</style>
      <div className="app">
        {/* Sidebar */}
        <div className="sidebar">
          <div className="logo-bar">
            <div className="logo">Meeting<span>Mind</span></div>
            <div className="logo-sub">AI for Indian Teams</div>
          </div>
          <div className="nav">
            <div className="nav-section">Workspace</div>
            {[
              { id: "record", icon: "🎙️", label: "New Meeting" },
              { id: "meetings", icon: "📋", label: "All Meetings" },
              { id: "analytics", icon: "📊", label: "Analytics" },
              { id: "settings", icon: "⚙️", label: "Settings" },
            ].map(n => (
              <div key={n.id} className={`nav-item ${page === n.id ? "active" : ""}`} onClick={() => setPage(n.id)}>
                <span>{n.icon}</span> {n.label}
              </div>
            ))}
          </div>

          <div style={{ padding: "8px 10px", borderTop: `1px solid ${COLORS.border}` }}>
            <div className="nav-section">Recent</div>
            <div className="meeting-list">
              {MEETINGS_DATA.map(m => (
                <div key={m.id} className={`meeting-item ${selectedMeeting === m.id ? "selected" : ""}`}
                  onClick={() => { setSelectedMeeting(m.id); setPage("meetings"); }}>
                  <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
                    <div className="mi-dot" style={{ marginTop: 5 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="mi-title">{m.title}</div>
                      <div className="mi-meta"><span>{m.date}</span><span>{m.duration}</span></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ padding: "12px 16px", borderTop: `1px solid ${COLORS.border}` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Avatar name="Rahul Sharma" size={28} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, color: COLORS.text }}>Rahul Sharma</div>
                <div style={{ fontSize: 10, color: COLORS.textMuted }}>Pro Plan · 47 meetings</div>
              </div>
            </div>
          </div>
        </div>

        {/* Main */}
        <div className="main">
          <div className="topbar">
            <div className="topbar-left">
              <div className="page-title">
                {page === "record" ? "New Meeting" : page === "meetings" ? "Meeting History" : page === "analytics" ? "Analytics" : "Settings"}
              </div>
              {recordState === "recording" && <span className="badge badge-red">● LIVE</span>}
              {recordState === "done" && <span className="badge badge-green">✓ Summarized</span>}
              {recordState === "processing" && <span className="badge badge-yellow">⟳ Processing</span>}
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <span className="badge badge-blue mono">IN/en · IST</span>
              {recordState === "done" && (
                <button className="btn btn-ghost" onClick={resetRecording}>+ New Meeting</button>
              )}
            </div>
          </div>

          <div className="content">
            {/* RECORD PAGE */}
            {page === "record" && (
              <>
                {recordState === "idle" && (
                  <div className="record-panel">
                    <div className="record-icon idle" style={{ fontSize: 28 }}>🎙️</div>
                    <div className="record-title">Start a Meeting</div>
                    <div className="record-sub">Real-time transcription optimized for Indian-English accents</div>
                    <div style={{ marginBottom: 20, maxWidth: 320, margin: "0 auto 20px" }}>
                      <input type="text" value={meetingTitle} onChange={e => setMeetingTitle(e.target.value)} placeholder="Meeting title..." />
                    </div>
                    <button className="btn btn-primary" style={{ margin: "0 auto" }} onClick={startRecording}>
                      🎙️ Start Recording
                    </button>
                    <div style={{ marginTop: 16, display: "flex", gap: 16, justifyContent: "center", flexWrap: "wrap" }}>
                      {["Google Meet", "Zoom", "MS Teams"].map(s => (
                        <span key={s} style={{ fontSize: 11, color: COLORS.textMuted, display: "flex", alignItems: "center", gap: 4 }}>
                          <span style={{ color: COLORS.accent }}>✓</span> {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {recordState === "recording" && (
                  <div className="record-panel">
                    <div className="record-icon recording">🔴</div>
                    <div className="timer">{formatTimer(timer)}</div>
                    <Waveform bars={16} />
                    <div className="record-sub" style={{ marginBottom: 12 }}>Transcribing in real-time · Indian-English model active</div>
                    {transcript && (
                      <div className="transcript-box" ref={transcriptRef}>
                        {transcript}<span className="transcript-cursor" />
                      </div>
                    )}
                    <button className="btn btn-danger" style={{ margin: "0 auto" }} onClick={stopRecording}>
                      ⏹ Stop & Summarize
                    </button>
                  </div>
                )}

                {recordState === "processing" && (
                  <div className="record-panel">
                    <div className="record-icon processing">⟳</div>
                    <div className="record-title">Generating Summary</div>
                    <div className="loading-dots"><span /><span /><span /></div>
                    <div className="loading-msg">{loadingMsg}</div>
                  </div>
                )}

                {recordState === "done" && summary && (
                  <>
                    {error && <div className="error-box">{error}</div>}
                    <div style={{ marginBottom: 20, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                      <h2 style={{ fontSize: 18, fontWeight: 800, color: COLORS.text }}>{meetingTitle}</h2>
                      <span className="badge badge-green">✓ Summarized</span>
                      <span className="badge badge-blue mono">{formatTimer(timer)}</span>
                    </div>

                    <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
                      {participants.map(p => (
                        <div key={p} className="participant-chip">
                          <Avatar name={p} size={18} />
                          <span className="p-name">{p}</span>
                        </div>
                      ))}
                    </div>

                    <div className="tab-row">
                      {["summary", "actions", "decisions", "slack"].map(t => (
                        <button key={t} className={`tab-btn ${summaryTab === t ? "active" : ""}`} onClick={() => setSummaryTab(t)}>
                          {t === "actions" ? `Actions (${actionItems.length})` : t.charAt(0).toUpperCase() + t.slice(1)}
                        </button>
                      ))}
                    </div>

                    {summaryTab === "summary" && (
                      <div className="card">
                        <div className="card-title"><span>📝</span> AI Summary</div>
                        <p className="summary-text">{summary}</p>
                      </div>
                    )}

                    {summaryTab === "actions" && (
                      <div className="card">
                        <div className="card-title"><span>✅</span> Action Items · {actionItems.filter((_, i) => !checkedItems[i]).length} pending</div>
                        {actionItems.map((a, i) => (
                          <div key={i} className="action-item">
                            <div className={`ai-check ${checkedItems[i] ? "done" : ""}`} onClick={() => toggleCheck(i)}>
                              {checkedItems[i] && <span style={{ fontSize: 10, color: "#000" }}>✓</span>}
                            </div>
                            <div style={{ flex: 1 }}>
                              <div className={`ai-text ${checkedItems[i] ? "done" : ""}`}>{a.task}</div>
                              <div style={{ display: "flex", gap: 12, marginTop: 4 }}>
                                <span className="ai-owner">@{a.owner}</span>
                                <span className="ai-deadline">📅 {a.deadline}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {summaryTab === "decisions" && (
                      <div className="card">
                        <div className="card-title"><span>🔴</span> Key Decisions</div>
                        {decisions.map((d, i) => (
                          <div key={i} className="decision-item">
                            <div className="dec-dot" />
                            <div className="dec-text">{d}</div>
                          </div>
                        ))}
                      </div>
                    )}

                    {summaryTab === "slack" && (
                      <div className="card">
                        <div className="card-title"><span>💬</span> Slack Preview</div>
                        <div className="slack-preview">
                          <div style={{ marginBottom: 8 }}>
                            <span className="slack-name">MeetingMind</span>
                            <span className="slack-app">APP</span>
                            <span className="slack-time">Today at {new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</span>
                          </div>
                          <div style={{ whiteSpace: "pre-wrap" }}>{slackText}</div>
                        </div>
                        <button className="btn btn-primary" style={{ marginTop: 16 }}
                          onClick={() => navigator.clipboard.writeText(slackText)}>
                          📋 Copy Slack Message
                        </button>
                      </div>
                    )}
                  </>
                )}
              </>
            )}

            {/* MEETINGS PAGE */}
            {page === "meetings" && (
              <>
                <div className="grid-3" style={{ marginBottom: 24 }}>
                  <StatCard val="47" label="Total meetings" change="↑ +12 this month" />
                  <StatCard val="2.1h" label="Avg meeting time saved" change="↓ from 4.2h/day" />
                  <StatCard val="94%" label="Summary acceptance rate" change="↑ vs 72% industry avg" />
                </div>
                <div style={{ display: "grid", gap: 8 }}>
                  {MEETINGS_DATA.map(m => (
                    <div key={m.id} className="card" style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 16 }}
                      onClick={() => { setSelectedMeeting(m.id); }}>
                      <div style={{ width: 40, height: 40, borderRadius: 10, background: COLORS.accentDim, border: `1px solid ${COLORS.accentBorder}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>📋</div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>{m.title}</div>
                        <div style={{ fontSize: 12, color: COLORS.textMuted, display: "flex", gap: 12 }}>
                          <span>📅 {m.date}</span><span>⏱ {m.duration}</span><span>👥 {m.participants} people</span>
                        </div>
                      </div>
                      <span className="badge badge-green">✓ Done</span>
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* ANALYTICS PAGE */}
            {page === "analytics" && (
              <>
                <div className="grid-3">
                  <StatCard val="47" label="Meetings this month" change="↑ +12 vs last month" />
                  <StatCard val="38h" label="Hours transcribed" change="↑ all-time high" />
                  <StatCard val="186" label="Action items created" change="↓ 34 pending" />
                </div>
                <div className="grid-2">
                  <div className="card">
                    <div className="card-title">Top speakers this month</div>
                    {[["Rahul", 34], ["Priya", 28], ["Suresh", 19], ["Anita", 11], ["Vikram", 8]].map(([n, p]) => (
                      <div key={n} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                        <Avatar name={n} size={24} />
                        <span style={{ fontSize: 13, fontWeight: 600, width: 60 }}>{n}</span>
                        <div style={{ flex: 1, height: 6, background: COLORS.surface, borderRadius: 3, overflow: "hidden" }}>
                          <div style={{ width: `${p * 2.5}%`, height: "100%", background: COLORS.accent, borderRadius: 3 }} />
                        </div>
                        <span className="mono" style={{ fontSize: 11, color: COLORS.textMuted, width: 30, textAlign: "right" }}>{p}%</span>
                      </div>
                    ))}
                  </div>
                  <div className="card">
                    <div className="card-title">Meeting time saved (hrs/week)</div>
                    <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 120, paddingTop: 10 }}>
                      {[1.2, 1.8, 1.4, 2.1, 2.4, 2.8, 3.1].map((v, i) => (
                        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                          <div style={{ width: "100%", height: `${v / 3.1 * 90}px`, background: i === 6 ? COLORS.accent : COLORS.accentDim, border: `1px solid ${COLORS.accentBorder}`, borderRadius: "4px 4px 0 0", transition: "height 0.3s" }} />
                          <span className="mono" style={{ fontSize: 9, color: COLORS.textMuted }}>W{i + 1}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* SETTINGS PAGE */}
            {page === "settings" && (
              <div style={{ maxWidth: 560 }}>
                <div className="card" style={{ marginBottom: 16 }}>
                  <div className="card-title">🎙️ Accent Profile</div>
                  <p style={{ fontSize: 13, color: COLORS.textMuted, marginBottom: 16, lineHeight: 1.6 }}>
                    Train MeetingMind on your voice for higher accuracy. Takes 2 minutes.
                  </p>
                  <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                    <span className="badge badge-green">✓ Profile trained</span>
                    <span className="badge badge-blue">WER: 6.2%</span>
                  </div>
                </div>
                <div className="card" style={{ marginBottom: 16 }}>
                  <div className="card-title">🔗 Integrations</div>
                  {[
                    { name: "Slack", status: "Connected", icon: "💬" },
                    { name: "Google Calendar", status: "Connected", icon: "📅" },
                    { name: "JIRA", status: "Connect", icon: "🔷" },
                    { name: "WhatsApp Business", status: "Connect", icon: "📱" },
                  ].map(int => (
                    <div key={int.name} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: `1px solid ${COLORS.border}` }}>
                      <span style={{ fontSize: 20 }}>{int.icon}</span>
                      <span style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{int.name}</span>
                      <span className={`badge ${int.status === "Connected" ? "badge-green" : "badge-blue"}`}>{int.status}</span>
                    </div>
                  ))}
                </div>
                <div className="card">
                  <div className="card-title">🔒 Privacy & Data</div>
                  <p style={{ fontSize: 13, color: COLORS.textMuted, lineHeight: 1.7 }}>
                    All audio is processed on AWS ap-south-1 (Mumbai). DPDPA compliant. Sensitive meetings can use on-device WASM processing — no audio leaves your device.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
