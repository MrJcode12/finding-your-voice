"use client";

import { useRouter } from "next/navigation";
import { AmbientOrbs, Button, Card, Caps, Eyebrow } from "@/components/fyv";

type Feature = {
  step: string;
  category: string;
  title: string;
  body: string;
};

type GrownupCard = { title: string; body: string };

const features: Feature[] = [
  {
    step: "01",
    category: "Ask",
    title: "Bring any question",
    body: "Even the ones that feel dumb. Especially those. Kai is trained to take every question seriously.",
  },
  {
    step: "02",
    category: "Think",
    title: "Get one question back, not a lecture",
    body: "No right answers. No grades. Just something good to think about — at your pace.",
  },
  {
    step: "03",
    category: "Notice",
    title: "See yourself getting braver",
    body: "A little scorecard that celebrates the moment you pushed back, changed your mind, or asked something hard.",
  },
];

const grownupCards: GrownupCard[] = [
  {
    title: "Trained to be safe",
    body: "Kai is specifically fine-tuned for kid conversations — no inappropriate content, no pressure, no judgment.",
  },
  {
    title: "Private by default",
    body: "No transcripts stored. Parents can export or delete sessions any time.",
  },
  {
    title: "Not a tutor",
    body: "Kai never gives answers or grades. It only asks better questions.",
  },
  {
    title: "10 minutes a day",
    body: "Short, unhurried sessions. Designed to be a treat, not a task.",
  },
];

export default function LandingPage() {
  const router = useRouter();
  return (
    <div
      className="fyv-grid-bg frame"
      data-screen-label="landing"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        position: "relative",
      }}
    >
      <AmbientOrbs variant="circles" />
      <nav
        style={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          padding: "28px 72px",
          fontSize: 14,
          position: "relative",
          zIndex: 1,
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 48,
            color: "var(--fyv-fg-muted)",
            fontSize: 13,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            fontWeight: 500,
          }}
        >
          <a href="#how" style={{ color: "inherit", textDecoration: "none" }}>
            how it works
          </a>
          <a
            href="#grown-ups"
            style={{ color: "inherit", textDecoration: "none" }}
          >
            for grown-ups
          </a>
          <a href="#" style={{ color: "inherit", textDecoration: "none" }}>
            sign in
          </a>
        </div>
      </nav>

      <section
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          padding: "64px 24px 96px",
          position: "relative",
          zIndex: 1,
        }}
      >
        <Eyebrow
          style={{
            marginBottom: 28,
            animation: "fyv-fade-up 700ms var(--fyv-ease-out) 80ms both",
          }}
        >
          A safe space to think out loud
        </Eyebrow>
        <h1
          className="fyv-hero"
          style={{
            margin: 0,
            maxWidth: 980,
            animation: "fyv-fade-up 700ms var(--fyv-ease-out) 180ms both",
          }}
        >
          it&apos;s okay not to know yet.
          <br />
          <span className="fyv-highlight-paint">ask anything</span>.
        </h1>
        <p
          style={{
            fontSize: 19,
            color: "var(--fyv-fg-muted)",
            maxWidth: 620,
            margin: "28px 0 40px",
            lineHeight: 1.55,
            animation: "fyv-fade-up 700ms var(--fyv-ease-out) 360ms both",
          }}
        >
          Finding Your Voice is a voice friend trained to help you figure things out — without
          judging, grading, or giving you the answer. Half-thoughts welcome.
          Weird questions welcome. You lead.
        </p>
        <div
          style={{
            animation: "fyv-fade-up 700ms var(--fyv-ease-out) 520ms both",
          }}
        >
          <Button variant="primary" onClick={() => router.push("/start")}>
            Let&apos;s talk →
          </Button>
        </div>
        <div
          style={{
            marginTop: 20,
            color: "var(--fyv-fg-quiet)",
            fontSize: 13,
            animation: "fyv-fade-in 800ms var(--fyv-ease-out) 700ms both",
          }}
        >
          Free. No sign-up. Nothing saved unless you say so.
        </div>
      </section>

      <section
        id="how"
        style={{ padding: "48px 72px 96px", position: "relative", zIndex: 1 }}
      >
        <div style={{ maxWidth: 1120, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <Eyebrow style={{ color: "var(--fyv-fg-quiet)", marginBottom: 18 }}>
              How it works
            </Eyebrow>
            <h2 className="fyv-display" style={{ margin: 0 }}>
              three small things that build{" "}
              <span className="fyv-highlight">confidence</span>
            </h2>
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 20,
            }}
          >
            {features.map((feature, i) => (
              <Card
                key={feature.step}
                style={{
                  padding: 32,
                  animation: `fyv-fade-up 700ms var(--fyv-ease-out) ${900 + i * 140}ms both`,
                  transition:
                    "transform 220ms var(--fyv-ease-out), box-shadow 220ms var(--fyv-ease-out)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.boxShadow = "var(--fyv-shadow-lift)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "var(--fyv-shadow-soft)";
                }}
              >
                <div
                  style={{
                    color: "var(--fyv-fg-quiet)",
                    fontSize: 12,
                    marginBottom: 20,
                    letterSpacing: "0.04em",
                  }}
                >
                  {feature.step}
                </div>
                <Caps style={{ marginBottom: 14 }}>{feature.category}</Caps>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 500,
                    letterSpacing: "-0.01em",
                    marginBottom: 12,
                    lineHeight: 1.2,
                  }}
                >
                  {feature.title}
                </div>
                <div
                  style={{
                    color: "var(--fyv-fg-muted)",
                    fontSize: 15,
                    lineHeight: 1.55,
                  }}
                >
                  {feature.body}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section
        id="grown-ups"
        className="fyv-grid-lines"
        style={{
          padding: "96px 72px",
          borderTop: "1px solid var(--fyv-border)",
          position: "relative",
          zIndex: 1,
          overflow: "hidden",
        }}
      >
        <AmbientOrbs variant="circles" contained />
        <div
          style={{
            position: "relative",
            zIndex: 1,
            maxWidth: 1120,
            margin: "0 auto",
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 96,
            alignItems: "center",
          }}
        >
          <div>
            <Eyebrow style={{ marginBottom: 20 }}>
              For parents &amp; teachers
            </Eyebrow>
            <h2 className="fyv-display" style={{ margin: "0 0 28px" }}>
              A calm place for kids to build the confidence to ask.
            </h2>
            <p
              style={{
                fontSize: 17,
                color: "var(--fyv-fg-muted)",
                lineHeight: 1.7,
                marginBottom: 16,
              }}
            >
              Finding Your Voice uses voice-first AI, specifically trained to
              be a safe thinking companion for 9–13 year-olds. No stakes, no
              grades, no wrong answers — just a patient listener that takes
              every question seriously.
            </p>
            <p
              style={{
                fontSize: 17,
                color: "var(--fyv-fg-muted)",
                lineHeight: 1.7,
                marginBottom: 32,
              }}
            >
              We don&apos;t measure what kids know. We notice the moments that
              make thinkers: when they push back, when they change their mind,
              when they ask something brave. Those are the moments we
              celebrate.
            </p>
            <Button variant="outline">Read the parent guide</Button>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {grownupCards.map((card) => (
              <div
                key={card.title}
                style={{
                  padding: "20px 24px",
                  background: "#fff",
                  border: "1px solid var(--fyv-border)",
                  borderRadius: 16,
                  boxShadow: "var(--fyv-shadow-soft)",
                }}
              >
                <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 6 }}>
                  {card.title}
                </div>
                <div
                  style={{
                    fontSize: 14,
                    color: "var(--fyv-fg-muted)",
                    lineHeight: 1.55,
                  }}
                >
                  {card.body}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer
        style={{
          padding: "32px 72px",
          display: "flex",
          justifyContent: "space-between",
          color: "var(--fyv-fg-quiet)",
          fontSize: 12,
          letterSpacing: "0.06em",
          position: "relative",
          zIndex: 1,
        }}
      >
        <div>© Finding Your Voice 2026</div>
        <div style={{ display: "flex", gap: 32 }}>
          <a href="#" style={{ color: "inherit", textDecoration: "none" }}>
            privacy
          </a>
          <a href="#" style={{ color: "inherit", textDecoration: "none" }}>
            for schools
          </a>
          <a href="#" style={{ color: "inherit", textDecoration: "none" }}>
            contact
          </a>
        </div>
      </footer>
    </div>
  );
}
