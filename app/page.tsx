"use client";

import React, { useEffect, useMemo, useState } from "react";

type Msg = { role: "user" | "assistant"; content: string };
type Panel = "firstSteps" | "supportHub" | "buddy" | "liveEvents" | null;

export default function Page() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [panel, setPanel] = useState<Panel>(null);
  const [isMobile, setIsMobile] = useState(false);

  // Detect mobile (responsive header layout)
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 700px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  }, []);

  const [messages, setMessages] = useState<Msg[]>([
    {
      role: "assistant",
      content:
        "Hi — I’m your PhD Buddy @ UCD. Here to help with onboarding, admin chaos, wellbeing, and the occasional “why did I start this PhD?” moment.",
    },
  ]);

  // Demo URLs (replace with real UCD pages later)
  const FIRST_STEPS_URL = "https://www.ucd.ie/";
  const SUPPORT_HUB_URL = "https://www.ucd.ie/";
  const BUDDY_URL = "https://www.ucd.ie/";

  const panelMeta = useMemo(() => {
    return {
      firstSteps: {
        title: "PhD First Steps @ UCD",
        desc: "Quick links + checklists for new PhDs: registration, milestones, reviews, and campus essentials.",
        url: FIRST_STEPS_URL,
        ask:
          "I’m new to UCD as a PhD student. Give me a short checklist for the first 2 weeks (admin + campus essentials).",
      },
      supportHub: {
        title: "Wellbeing & Support Hub",
        desc: "Support services for wellbeing, finances, academic issues, and who to contact when things feel heavy.",
        url: SUPPORT_HUB_URL,
        ask:
          "I feel overwhelmed. What support options are available at UCD for PhD students? Keep it short and practical.",
      },
      buddy: {
        title: "Find a PhD Buddy",
        desc: "Connect with an experienced PhD student or peer mentor in UCD for friendly guidance.",
        url: BUDDY_URL,
        ask:
          "I want to connect with a peer mentor / PhD buddy at UCD. What’s the best way to find one, and what should I say in my first message?",
      },
      liveEvents: {
        title: "Live Events @ UCD",
        desc: "Stay updated with live events and sessions happening now at UCD.",
        url: "https://www.ucd.ie/",
        ask: "What live events are happening now at UCD?",
      },
    } as const;
  }, []);

  async function sendPrompt(textOverride?: string) {
    const text = (textOverride ?? prompt).trim();
    if (!text || loading) return;

    setLoading(true);
    setPrompt("");

    setMessages((m) => [...m, { role: "user", content: text }]);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text }),
      });

      const data = await res.json();
      const reply = data.text ?? "(No response)";
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        {
          role: "assistant",
          content:
            "Sorry — I couldn’t reach the server. (Check terminal logs / API quota.)",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Enter to send, Shift+Enter for newline
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendPrompt();
    }
  }

  const headerTitle = isMobile ? (
    <div style={{ lineHeight: 1.05 }}>
      <div style={{ fontSize: 16, fontWeight: 900 }}>PhD Buddy</div>
      <div style={{ fontSize: 12, opacity: 0.78, fontWeight: 700 }}>@ UCD</div>
    </div>
  ) : (
    <div style={{ lineHeight: 1.1 }}>
      <div style={{ fontSize: 16, fontWeight: 900 }}>PhD Buddy @ UCD</div>
      <div style={{ fontSize: 12, opacity: 0.75 }}>Local demo • Chat + quick actions</div>
    </div>
  );

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0b0f14",
        color: "#e8edf2",
        fontFamily: "system-ui",
      }}
    >
      {/* Header */}
      <header
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: isMobile ? "12px 12px" : "16px 20px",
          borderBottom: "1px solid rgba(255,255,255,0.08)",
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.04), rgba(255,255,255,0.00))",
          position: "sticky",
          top: 0,
          backdropFilter: "blur(8px)",
          zIndex: 10,
        }}
      >
        {/* UCD logo (expects public/ucd.png) */}
        <img
          src="/ucd.png"
          alt="UCD"
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            objectFit: "cover",
            flex: "0 0 auto",
          }}
        />

        {headerTitle}

        {/* Buttons: desktop row, mobile scrollable chips */}
        <div
          style={{
            marginLeft: "auto",
            display: "flex",
            gap: 8,
            overflowX: "auto",
            WebkitOverflowScrolling: "touch",
            maxWidth: isMobile ? "55vw" : "none",
            paddingBottom: 2,
          }}
        >
          <button onClick={() => setPanel("liveEvents")} style={chipStyle()}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: 999,
                  background: "#ef4444",
                  boxShadow: "0 0 8px #ef4444",
                  flex: "0 0 auto",
                }}
              />
              {isMobile ? "Live" : "Live events @ UCD"}
            </span>
          </button>

          <button onClick={() => setPanel("firstSteps")} style={chipStyle()}>
            {isMobile ? "First Steps" : "PhD First Steps @ UCD"}
          </button>

          <button onClick={() => setPanel("supportHub")} style={chipStyle()}>
            {isMobile ? "Support Hub" : "Wellbeing & Support Hub"}
          </button>

          <button onClick={() => setPanel("buddy")} style={chipStyle()}>
            {isMobile ? "Find a Buddy" : "Find a PhD Buddy"}
          </button>
        </div>
      </header>

      {/* Chat area */}
      <main
        style={{
          maxWidth: 920,
          margin: "0 auto",
          padding: "18px 14px 120px",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {messages.map((m, idx) => {
            const isWelcome = idx === 0 && m.role === "assistant";
            return (
              <div
                key={idx}
                style={{
                  display: "flex",
                  justifyContent: m.role === "user" ? "flex-end" : "flex-start",
                }}
              >
                <div
                  style={{
                    maxWidth: "78%",
                    padding: isWelcome ? "14px 16px" : "12px 14px",
                    borderRadius: 18,
                    whiteSpace: "pre-wrap",
                    lineHeight: 1.6,
                    fontSize: isWelcome ? 16 : 14,
                    fontWeight: isWelcome ? 650 : 400,
                    background:
                      m.role === "user"
                        ? "linear-gradient(180deg, #2f7cf6, #2563eb)"
                        : isWelcome
                        ? "linear-gradient(180deg, rgba(255,255,255,0.14), rgba(255,255,255,0.06))"
                        : "rgba(255,255,255,0.07)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    color: "#e8edf2",
                    boxShadow:
                      m.role === "user"
                        ? "0 10px 30px rgba(37,99,235,0.18)"
                        : isWelcome
                        ? "0 10px 40px rgba(255,255,255,0.08)"
                        : "0 10px 30px rgba(0,0,0,0.22)",
                  }}
                >
                  {m.content}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Composer */}
      <div
        style={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          padding: "14px 14px 18px",
          background:
            "linear-gradient(180deg, rgba(11,15,20,0.0), rgba(11,15,20,0.90) 30%, rgba(11,15,20,1))",
          borderTop: "1px solid rgba(255,255,255,0.06)",
        }}
      >
        <div
          style={{
            maxWidth: 920,
            margin: "0 auto",
            display: "flex",
            gap: 10,
            alignItems: "flex-end",
          }}
        >
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={onKeyDown}
            rows={2}
            placeholder="Write your prompt… (Enter to send, Shift+Enter for new line)"
            style={{
              flex: 1,
              resize: "none",
              padding: "12px 12px",
              borderRadius: 14,
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(255,255,255,0.10)",
              color: "#e8edf2",
              fontSize: 15,
              outline: "none",
            }}
          />

          <button
            onClick={() => sendPrompt()}
            disabled={loading || !prompt.trim()}
            style={{
              padding: "12px 16px",
              borderRadius: 14,
              background: loading || !prompt.trim() ? "#1f2a37" : "#2563eb",
              border: "1px solid rgba(255,255,255,0.10)",
              color: "#fff",
              cursor: loading || !prompt.trim() ? "not-allowed" : "pointer",
              fontWeight: 900,
              minWidth: 90,
            }}
          >
            {loading ? "..." : "Send"}
          </button>
        </div>
      </div>

      {/* Overlay panels */}
      {panel && (
        <div
          onClick={() => setPanel(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 18,
            zIndex: 50,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(980px, 96vw)",
              height: "min(560px, 82vh)",
              borderRadius: 18,
              background: "#0f172a",
              border: "1px solid rgba(255,255,255,0.12)",
              overflow: "hidden",
              boxShadow: "0 30px 80px rgba(0,0,0,0.55)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              style={{
                padding: "12px 14px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                borderBottom: "1px solid rgba(255,255,255,0.10)",
                gap: 12,
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <div style={{ fontWeight: 900 }}>
                  {panelMeta[panel].title}
                </div>
                <div style={{ fontSize: 12, opacity: 0.8 }}>
                  {panelMeta[panel].desc}
                </div>
              </div>

              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "flex-end" }}>
                <button
                  onClick={() => {
                    const ask = panelMeta[panel].ask;
                    setPanel(null);
                    sendPrompt(ask);
                  }}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 12,
                    background: "#2563eb",
                    border: "1px solid rgba(255,255,255,0.10)",
                    color: "white",
                    cursor: "pointer",
                    fontWeight: 900,
                  }}
                >
                  Ask PhD Buddy
                </button>

                <a
                  href={panelMeta[panel].url}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    padding: "10px 12px",
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.10)",
                    color: "#e8edf2",
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    fontWeight: 800,
                  }}
                >
                  Open official page ↗
                </a>

                <button
                  onClick={() => setPanel(null)}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 12,
                    background: "rgba(255,255,255,0.08)",
                    border: "1px solid rgba(255,255,255,0.10)",
                    color: "#e8edf2",
                    cursor: "pointer",
                    fontWeight: 800,
                  }}
                >
                  Close
                </button>
              </div>
            </div>

            <iframe
              src={panelMeta[panel].url}
              style={{ border: "none", width: "100%", height: "100%" }}
              title={panelMeta[panel].title}
            />
          </div>
        </div>
      )}
    </div>
  );
}

function chipStyle(): React.CSSProperties {
  return {
    padding: "10px 12px",
    borderRadius: 999,
    background: "rgba(255,255,255,0.08)",
    border: "1px solid rgba(255,255,255,0.10)",
    color: "#e8edf2",
    cursor: "pointer",
    fontWeight: 800,
    whiteSpace: "nowrap",
    flex: "0 0 auto",
  };
}