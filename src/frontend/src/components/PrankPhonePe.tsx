import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

// ── Helpers ─────────────────────────────────────────────────────────────────

function generateTxnId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let id = "TXN";
  for (let i = 0; i < 12; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

function generateUpiRef(): string {
  let ref = "";
  for (let i = 0; i < 12; i++) {
    ref += Math.floor(Math.random() * 10);
  }
  return ref;
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDateTime(d: Date): string {
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

// ── Confetti ─────────────────────────────────────────────────────────────────

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
  shape: "rect" | "circle" | "triangle";
}

function ConfettiCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = [
      "#5f259f",
      "#9b59b6",
      "#00b85c",
      "#27ae60",
      "#f39c12",
      "#e74c3c",
      "#3498db",
      "#e91e8c",
      "#ffd700",
      "#ff6b6b",
      "#4ecdc4",
      "#45b7d1",
    ];
    const shapes: Array<"rect" | "circle" | "triangle"> = [
      "rect",
      "circle",
      "triangle",
    ];

    // Burst from center-top area
    const cx = canvas.width / 2;
    const cy = canvas.height * 0.3;

    for (let i = 0; i < 160; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 10;
      particlesRef.current.push({
        x: cx + (Math.random() - 0.5) * 60,
        y: cy + (Math.random() - 0.5) * 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 5 + Math.random() * 9,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.2,
        opacity: 1,
        shape: shapes[Math.floor(Math.random() * shapes.length)],
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particlesRef.current = particlesRef.current.filter(
        (p) => p.opacity > 0.01,
      );

      for (const p of particlesRef.current) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.25; // gravity
        p.vx *= 0.99;
        p.rotation += p.rotationSpeed;
        p.opacity -= 0.008;

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === "rect") {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        } else if (p.shape === "circle") {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -p.size / 2);
          ctx.lineTo(p.size / 2, p.size / 2);
          ctx.lineTo(-p.size / 2, p.size / 2);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      if (particlesRef.current.length > 0) {
        rafRef.current = requestAnimationFrame(draw);
      }
    };

    rafRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50"
    />
  );
}

// ── PhonePe Logo SVG ─────────────────────────────────────────────────────────

function PhonePeLogo({ size = 28 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="40" height="40" rx="10" fill="white" fillOpacity="0.15" />
      <path
        d="M20 6C12.268 6 6 12.268 6 20C6 27.732 12.268 34 20 34C27.732 34 34 27.732 34 20C34 12.268 27.732 6 20 6Z"
        fill="white"
        fillOpacity="0.9"
      />
      <path
        d="M16 14H22C24.209 14 26 15.791 26 18C26 20.209 24.209 22 22 22H18V27H16V14Z"
        fill="#5f259f"
      />
      <rect
        x="18"
        y="16"
        width="3.5"
        height="4"
        rx="1.5"
        fill="#5f259f"
        opacity="0"
      />
    </svg>
  );
}

// ── Animated Checkmark ───────────────────────────────────────────────────────

function AnimatedCheckmark() {
  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: 120, height: 120 }}
    >
      {/* Pulse rings */}
      <div
        className="absolute rounded-full"
        style={{
          width: 120,
          height: 120,
          background: "oklch(0.56 0.2 145 / 0.15)",
          animation: "confetti-ring-1 1.8s ease-out infinite",
        }}
      />
      <div
        className="absolute rounded-full"
        style={{
          width: 120,
          height: 120,
          background: "oklch(0.56 0.2 145 / 0.1)",
          animation: "confetti-ring-1 1.8s ease-out 0.4s infinite",
        }}
      />
      {/* Green circle */}
      <div
        className="relative flex items-center justify-center rounded-full"
        style={{
          width: 88,
          height: 88,
          background:
            "linear-gradient(135deg, oklch(0.62 0.22 145), oklch(0.5 0.19 145))",
          boxShadow: "0 8px 32px oklch(0.56 0.2 145 / 0.45)",
          animation:
            "check-circle-in 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
        }}
      >
        <svg
          aria-hidden="true"
          width="46"
          height="46"
          viewBox="0 0 46 46"
          fill="none"
        >
          <polyline
            className="check-path"
            points="10,24 20,34 38,14"
            stroke="white"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
        </svg>
      </div>
    </div>
  );
}

// ── Processing Step Text ──────────────────────────────────────────────────────

const STEPS = [
  "Initiating payment...",
  "Verifying UPI ID...",
  "Connecting to bank...",
  "Processing transaction...",
];

function ProcessingOverlay({ onComplete }: { onComplete: () => void }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [stepVisible, setStepVisible] = useState(true);

  useEffect(() => {
    if (currentStep >= STEPS.length) {
      const t = setTimeout(onComplete, 200);
      return () => clearTimeout(t);
    }

    const t = setTimeout(() => {
      setStepVisible(false);
      const t2 = setTimeout(() => {
        setCurrentStep((prev) => prev + 1);
        setStepVisible(true);
      }, 200);
      return () => clearTimeout(t2);
    }, 800);

    return () => clearTimeout(t);
  }, [currentStep, onComplete]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        background: "rgba(10, 4, 20, 0.72)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
      data-ocid="payment.loading_state"
    >
      {/* Card */}
      <div
        className="flex flex-col items-center gap-6"
        style={{
          background: "white",
          borderRadius: 24,
          padding: "40px 36px",
          width: "calc(100% - 48px)",
          maxWidth: 340,
          boxShadow:
            "0 32px 80px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.06)",
          animation: "modal-in 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
        }}
      >
        {/* PhonePe brand mark */}
        <div className="flex items-center gap-2.5" style={{ marginBottom: -8 }}>
          <div
            className="flex items-center justify-center rounded-xl"
            style={{
              width: 36,
              height: 36,
              background: "linear-gradient(135deg, #5f259f, #8b3fc4)",
            }}
          >
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 40 40"
              fill="none"
            >
              <path
                d="M20 6C12.268 6 6 12.268 6 20C6 27.732 12.268 34 20 34C27.732 34 34 27.732 34 20C34 12.268 27.732 6 20 6Z"
                fill="white"
                fillOpacity="0.9"
              />
              <path
                d="M16 14H22C24.209 14 26 15.791 26 18C26 20.209 24.209 22 22 22H18V27H16V14Z"
                fill="#5f259f"
              />
            </svg>
          </div>
          <span
            style={{
              fontFamily: "Bricolage Grotesque, sans-serif",
              fontSize: 18,
              fontWeight: 800,
              color: "#5f259f",
              letterSpacing: "-0.3px",
            }}
          >
            PhonePe
          </span>
        </div>

        {/* Spinner */}
        <div
          className="relative flex items-center justify-center"
          style={{ width: 72, height: 72 }}
        >
          {/* Outer ring */}
          <div
            style={{
              position: "absolute",
              width: 72,
              height: 72,
              borderRadius: "50%",
              border: "3px solid oklch(0.92 0.008 305)",
            }}
          />
          {/* Spinning arc */}
          <div
            style={{
              position: "absolute",
              width: 72,
              height: 72,
              borderRadius: "50%",
              border: "3px solid transparent",
              borderTopColor: "#5f259f",
              borderRightColor: "#8b3fc4",
              animation: "spin 0.8s linear infinite",
            }}
          />
          {/* UPI badge center */}
          <div
            style={{
              width: 40,
              height: 40,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #5f259f, #8b3fc4)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span
              style={{
                color: "white",
                fontSize: 9,
                fontWeight: 700,
                letterSpacing: "0.08em",
              }}
            >
              UPI
            </span>
          </div>
        </div>

        {/* Step text */}
        <div style={{ textAlign: "center", minHeight: 52 }}>
          <div
            style={{
              fontSize: 16,
              fontWeight: 700,
              color: "#1a0d2e",
              fontFamily: "Sora, sans-serif",
              transition: "opacity 0.2s ease",
              opacity: stepVisible && currentStep < STEPS.length ? 1 : 0,
              letterSpacing: "-0.2px",
            }}
          >
            {STEPS[Math.min(currentStep, STEPS.length - 1)]}
          </div>
          <div
            style={{
              marginTop: 6,
              fontSize: 12,
              color: "oklch(0.6 0.012 280)",
              fontFamily: "Sora, sans-serif",
            }}
          >
            Please do not close the app
          </div>
        </div>

        {/* Step dots */}
        <div className="flex items-center gap-2" style={{ marginTop: -8 }}>
          {STEPS.map((step, i) => (
            <div
              key={step}
              style={{
                width: i === currentStep ? 20 : 7,
                height: 7,
                borderRadius: 4,
                background:
                  i <= currentStep ? "#5f259f" : "oklch(0.88 0.01 280)",
                transition: "all 0.3s ease",
              }}
            />
          ))}
        </div>

        {/* Secure UPI footer */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            color: "oklch(0.65 0.012 280)",
            fontSize: 11,
            marginTop: -8,
          }}
        >
          <svg
            aria-hidden="true"
            width="12"
            height="12"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M12 2L4 6v6c0 5.25 3.5 10.15 8 11.5C16.5 22.15 20 17.25 20 12V6L12 2z"
              fill="oklch(0.56 0.2 145)"
            />
          </svg>
          <span>Secured by NPCI BHIM UPI</span>
        </div>
      </div>
    </div>
  );
}

// ── Success Screen ────────────────────────────────────────────────────────────

interface SuccessData {
  recipientName: string;
  upiId: string;
  amount: number;
  note: string;
  txnId: string;
  upiRef: string;
  timestamp: Date;
}

function SuccessScreen({
  data,
  onNewPayment,
}: {
  data: SuccessData;
  onNewPayment: () => void;
}) {
  const [showConfetti, setShowConfetti] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setShowConfetti(false), 4500);
    return () => clearTimeout(t);
  }, []);

  const handleShare = useCallback(async () => {
    const text = `✅ PhonePe Payment Successful!\n₹${data.amount.toFixed(2)} paid to ${data.recipientName}\nTxn ID: ${data.txnId}\n${formatDateTime(data.timestamp)}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Payment Successful", text });
      } catch {
        // user cancelled
      }
    } else {
      toast.success("Screenshot and share! 📸", {
        description: "Share this payment receipt with your friends",
        duration: 3000,
      });
    }
  }, [data]);

  return (
    <div
      className="fixed inset-0 flex flex-col overflow-hidden"
      style={{ background: "#f0faf4", fontFamily: "Sora, sans-serif" }}
      data-ocid="payment.success_state"
    >
      {showConfetti && <ConfettiCanvas />}

      {/* Header strip */}
      <div
        style={{
          background: "linear-gradient(135deg, #00b85c, #00963f)",
          height: 6,
          flexShrink: 0,
        }}
      />

      {/* PhonePe top bar */}
      <div
        style={{
          background: "linear-gradient(135deg, #5f259f, #8b3fc4)",
          padding: "14px 20px",
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <div className="flex items-center gap-2">
          <PhonePeLogo size={32} />
          <span
            style={{
              fontFamily: "Bricolage Grotesque, sans-serif",
              fontSize: 20,
              fontWeight: 800,
              color: "white",
              letterSpacing: "-0.3px",
            }}
          >
            PhonePe
          </span>
        </div>
        <span
          style={{
            color: "rgba(255,255,255,0.75)",
            fontSize: 11,
            fontWeight: 600,
            letterSpacing: "0.08em",
          }}
        >
          BHIM UPI
        </span>
      </div>

      {/* Scrollable content */}
      <div
        className="flex-1 overflow-y-auto"
        style={{ overscrollBehavior: "contain" }}
      >
        <div
          style={{
            maxWidth: 420,
            margin: "0 auto",
            padding: "0 16px 100px",
          }}
        >
          {/* Success icon & title */}
          <div
            className="flex flex-col items-center pt-10 pb-6"
            style={{ animation: "slide-up-fade 0.4s ease-out forwards" }}
          >
            <AnimatedCheckmark />
            <h1
              style={{
                marginTop: 20,
                fontFamily: "Bricolage Grotesque, sans-serif",
                fontSize: 26,
                fontWeight: 800,
                color: "#1a3d2b",
                letterSpacing: "-0.5px",
                textAlign: "center",
              }}
            >
              Payment Successful!
            </h1>
            <p
              style={{
                color: "#4a7a5a",
                fontSize: 14,
                marginTop: 4,
                textAlign: "center",
              }}
            >
              Your payment has been processed
            </p>
          </div>

          {/* Amount card */}
          <div
            style={{
              background: "white",
              borderRadius: 20,
              padding: "24px 20px 20px",
              boxShadow:
                "0 4px 20px rgba(0, 184, 92, 0.12), 0 1px 4px rgba(0,0,0,0.04)",
              border: "1px solid rgba(0, 184, 92, 0.15)",
              marginBottom: 12,
              animation: "slide-up-fade 0.4s ease-out 0.1s both",
              textAlign: "center",
            }}
          >
            <div
              style={{
                fontSize: 42,
                fontWeight: 900,
                color: "#1a3d2b",
                fontFamily: "Bricolage Grotesque, sans-serif",
                letterSpacing: "-1.5px",
              }}
            >
              ₹{formatCurrency(data.amount)}
            </div>
            <div
              style={{
                color: "#4a7a5a",
                fontSize: 13,
                marginTop: 6,
              }}
            >
              Paid to
            </div>
            <div
              style={{
                color: "#1a3d2b",
                fontSize: 18,
                fontWeight: 700,
                marginTop: 2,
                letterSpacing: "-0.2px",
              }}
            >
              {data.recipientName}
            </div>
            <div
              style={{
                color: "#7aab8a",
                fontSize: 12,
                marginTop: 2,
                fontFamily: "Geist Mono, monospace",
              }}
            >
              {data.upiId}
            </div>
            {data.note && (
              <div
                style={{
                  marginTop: 12,
                  background: "#f0faf4",
                  borderRadius: 10,
                  padding: "8px 14px",
                  color: "#4a7a5a",
                  fontSize: 13,
                  fontStyle: "italic",
                }}
              >
                "{data.note}"
              </div>
            )}
          </div>

          {/* Transaction details card */}
          <div
            style={{
              background: "white",
              borderRadius: 20,
              padding: "18px 20px",
              boxShadow: "0 2px 12px rgba(0,0,0,0.05)",
              marginBottom: 12,
              animation: "slide-up-fade 0.4s ease-out 0.18s both",
            }}
          >
            <div
              style={{
                fontSize: 11,
                fontWeight: 700,
                color: "#5f259f",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                marginBottom: 14,
              }}
            >
              Transaction Details
            </div>
            {[
              { label: "Transaction ID", value: data.txnId, mono: true },
              { label: "UPI Ref. ID", value: data.upiRef, mono: true },
              { label: "Date & Time", value: formatDateTime(data.timestamp) },
              { label: "Payment Method", value: "UPI" },
              { label: "Status", value: "SUCCESS", success: true },
            ].map(({ label, value, mono, success }, i, arr) => (
              <div
                key={label}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  paddingTop: i > 0 ? 11 : 0,
                  paddingBottom: 11,
                  borderBottom:
                    i < arr.length - 1 ? "1px solid #f0f0f4" : "none",
                }}
              >
                <span style={{ color: "#7a8a8a", fontSize: 13, flexShrink: 0 }}>
                  {label}
                </span>
                <span
                  style={{
                    color: success ? "#00963f" : "#1a1a2e",
                    fontSize: 13,
                    fontWeight: success ? 700 : 500,
                    textAlign: "right",
                    fontFamily: mono ? "Geist Mono, monospace" : undefined,
                    wordBreak: "break-all",
                    letterSpacing: mono ? "0.02em" : undefined,
                  }}
                >
                  {value}
                </span>
              </div>
            ))}
          </div>

          {/* NPCI badge */}
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              gap: 6,
              animation: "slide-up-fade 0.4s ease-out 0.26s both",
              marginBottom: 4,
            }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "6px 14px",
                borderRadius: 20,
                background: "rgba(0, 184, 92, 0.1)",
                border: "1px solid rgba(0, 184, 92, 0.2)",
              }}
            >
              <div
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: "#00b85c",
                  animation: "pulse-dot 1.5s ease-in-out infinite",
                }}
              />
              <span
                style={{
                  color: "#007a3a",
                  fontSize: 12,
                  fontWeight: 600,
                  letterSpacing: "0.04em",
                }}
              >
                COMPLETED
              </span>
            </div>
          </div>

          <div
            style={{
              textAlign: "center",
              marginTop: 12,
              color: "#9aabaa",
              fontSize: 11,
              animation: "slide-up-fade 0.4s ease-out 0.3s both",
            }}
          >
            Secured by{" "}
            <span style={{ color: "#5f259f", fontWeight: 600 }}>
              NPCI BHIM UPI
            </span>
          </div>
        </div>
      </div>

      {/* Bottom action bar */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "12px 16px 24px",
          background: "white",
          borderTop: "1px solid #e8f5ee",
          boxShadow: "0 -4px 20px rgba(0,0,0,0.06)",
          display: "flex",
          gap: 10,
          maxWidth: 420,
          margin: "0 auto",
        }}
      >
        <button
          type="button"
          data-ocid="payment.share_button"
          onClick={handleShare}
          style={{
            flex: 1,
            padding: "13px",
            borderRadius: 12,
            background: "rgba(95, 37, 159, 0.08)",
            border: "1.5px solid rgba(95, 37, 159, 0.2)",
            color: "#5f259f",
            fontSize: 14,
            fontWeight: 600,
            cursor: "pointer",
            fontFamily: "Sora, sans-serif",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            transition: "all 0.15s",
          }}
        >
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
          Share
        </button>
        <button
          type="button"
          data-ocid="payment.new_payment_button"
          onClick={onNewPayment}
          style={{
            flex: 2,
            padding: "13px",
            borderRadius: 12,
            background: "linear-gradient(135deg, #5f259f, #8b3fc4)",
            border: "none",
            color: "white",
            fontSize: 14,
            fontWeight: 700,
            cursor: "pointer",
            fontFamily: "Sora, sans-serif",
            letterSpacing: "-0.1px",
            boxShadow: "0 4px 16px rgba(95, 37, 159, 0.35)",
            transition: "all 0.15s",
          }}
        >
          + New Payment
        </button>
      </div>
    </div>
  );
}

// ── Payment Form ──────────────────────────────────────────────────────────────

type AppState = "form" | "processing" | "success";

export default function PrankPhonePe() {
  const [appState, setAppState] = useState<AppState>("form");
  const [recipientName, setRecipientName] = useState("");
  const [upiId, setUpiId] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successData, setSuccessData] = useState<SuccessData | null>(null);

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!recipientName.trim())
      newErrors.recipientName = "Recipient name is required";
    if (!amount || Number(amount) <= 0)
      newErrors.amount = "Enter a valid amount";
    return newErrors;
  };

  const handlePay = () => {
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    setAppState("processing");
  };

  const handleProcessingComplete = useCallback(() => {
    const data: SuccessData = {
      recipientName: recipientName.trim() || "Unknown",
      upiId: upiId.trim() || "unknown@upi",
      amount: Number(amount) || 0,
      note: note.trim(),
      txnId: generateTxnId(),
      upiRef: generateUpiRef(),
      timestamp: new Date(),
    };
    setSuccessData(data);
    setAppState("success");
  }, [recipientName, upiId, amount, note]);

  const handleNewPayment = () => {
    setRecipientName("");
    setUpiId("");
    setAmount("");
    setNote("");
    setErrors({});
    setSuccessData(null);
    setAppState("form");
  };

  if (appState === "success" && successData) {
    return <SuccessScreen data={successData} onNewPayment={handleNewPayment} />;
  }

  return (
    <>
      {appState === "processing" && (
        <ProcessingOverlay onComplete={handleProcessingComplete} />
      )}
      <div
        className="min-h-screen flex flex-col"
        style={{
          background: "#f5f3fa",
          fontFamily: "Sora, sans-serif",
          backgroundImage:
            "radial-gradient(circle at 20% 0%, rgba(95, 37, 159, 0.06) 0%, transparent 50%)",
        }}
      >
        {/* Header */}
        <header
          style={{
            background:
              "linear-gradient(135deg, #3d0e70 0%, #5f259f 60%, #8b3fc4 100%)",
            padding: "0",
            flexShrink: 0,
          }}
        >
          {/* Status bar */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "10px 20px 0",
              color: "rgba(255,255,255,0.8)",
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            <span>
              {new Date().toLocaleTimeString("en-IN", {
                hour: "2-digit",
                minute: "2-digit",
                hour12: false,
              })}
            </span>
            <div className="flex items-center gap-2">
              <svg
                aria-hidden="true"
                width="16"
                height="11"
                viewBox="0 0 16 11"
                fill="none"
              >
                <rect
                  x="0"
                  y="4"
                  width="3"
                  height="7"
                  rx="0.5"
                  fill="rgba(255,255,255,0.85)"
                />
                <rect
                  x="4.5"
                  y="2.5"
                  width="3"
                  height="8.5"
                  rx="0.5"
                  fill="rgba(255,255,255,0.85)"
                />
                <rect
                  x="9"
                  y="1"
                  width="3"
                  height="10"
                  rx="0.5"
                  fill="rgba(255,255,255,0.85)"
                />
                <rect
                  x="13.5"
                  y="0"
                  width="2.5"
                  height="11"
                  rx="0.5"
                  fill="rgba(255,255,255,0.85)"
                />
              </svg>
              <svg
                aria-hidden="true"
                width="15"
                height="11"
                viewBox="0 0 15 11"
                fill="none"
              >
                <path
                  d="M7.5 2.5C9.5 2.5 11.3 3.3 12.6 4.7L14 3.2C12.3 1.2 9.9 0 7.5 0C5.1 0 2.7 1.2 1 3.2L2.4 4.7C3.7 3.3 5.5 2.5 7.5 2.5Z"
                  fill="rgba(255,255,255,0.85)"
                />
                <path
                  d="M7.5 5C8.7 5 9.8 5.5 10.5 6.3L11.9 4.8C10.8 3.7 9.2 3 7.5 3C5.8 3 4.2 3.7 3.1 4.8L4.5 6.3C5.2 5.5 6.3 5 7.5 5Z"
                  fill="rgba(255,255,255,0.85)"
                />
                <circle
                  cx="7.5"
                  cy="8.5"
                  r="1.5"
                  fill="rgba(255,255,255,0.85)"
                />
              </svg>
              <div style={{ display: "flex", gap: 1 }}>
                <div
                  style={{
                    width: 22,
                    height: 11,
                    borderRadius: 2.5,
                    border: "1.5px solid rgba(255,255,255,0.7)",
                    padding: "1.5px",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      width: "72%",
                      height: "100%",
                      background: "rgba(255,255,255,0.9)",
                      borderRadius: 1,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* App title row */}
          <div
            style={{
              maxWidth: 420,
              margin: "0 auto",
              padding: "16px 20px 22px",
              display: "flex",
              alignItems: "center",
              gap: 12,
            }}
          >
            <PhonePeLogo size={40} />
            <div>
              <div
                style={{
                  fontFamily: "Bricolage Grotesque, sans-serif",
                  fontSize: 24,
                  fontWeight: 800,
                  color: "white",
                  letterSpacing: "-0.5px",
                  lineHeight: 1.1,
                }}
              >
                PhonePe
              </div>
              <div
                style={{
                  fontSize: 11,
                  color: "rgba(255,255,255,0.65)",
                  fontWeight: 500,
                  marginTop: 1,
                }}
              >
                UPI Payment
              </div>
            </div>
            <div
              style={{
                marginLeft: "auto",
                display: "flex",
                alignItems: "center",
                gap: 6,
                background: "rgba(255,255,255,0.15)",
                borderRadius: 20,
                padding: "5px 10px",
                backdropFilter: "blur(8px)",
              }}
            >
              <svg
                aria-hidden="true"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M12 2L4 6v6c0 5.25 3.5 10.15 8 11.5C16.5 22.15 20 17.25 20 12V6L12 2z"
                  fill="rgba(255,255,255,0.9)"
                />
              </svg>
              <span style={{ color: "white", fontSize: 11, fontWeight: 600 }}>
                Secure
              </span>
            </div>
          </div>
        </header>

        {/* Main form */}
        <main
          className="flex-1 overflow-y-auto"
          style={{ padding: "0 0 32px" }}
        >
          <div style={{ maxWidth: 420, margin: "0 auto", padding: "0 16px" }}>
            {/* Recipient avatar section */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                padding: "24px 0 20px",
                animation: "slide-up-fade 0.35s ease-out forwards",
              }}
            >
              <div
                style={{
                  width: 60,
                  height: 60,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #5f259f, #8b3fc4)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 10,
                  boxShadow: "0 4px 16px rgba(95, 37, 159, 0.3)",
                }}
              >
                <svg
                  aria-hidden="true"
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="white"
                  strokeWidth="1.8"
                >
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              </div>
              <h2
                style={{
                  fontFamily: "Bricolage Grotesque, sans-serif",
                  fontSize: 20,
                  fontWeight: 700,
                  color: "#1a0d2e",
                  letterSpacing: "-0.3px",
                }}
              >
                Send Money
              </h2>
              <p style={{ color: "#7a6a8a", fontSize: 13, marginTop: 2 }}>
                Enter payment details below
              </p>
            </div>

            {/* Form card */}
            <div
              style={{
                background: "white",
                borderRadius: 20,
                padding: "20px",
                boxShadow:
                  "0 4px 20px rgba(95, 37, 159, 0.08), 0 1px 4px rgba(0,0,0,0.04)",
                animation: "slide-up-fade 0.35s ease-out 0.05s both",
              }}
            >
              {/* Recipient Name */}
              <div style={{ marginBottom: 16 }}>
                <label
                  htmlFor="recipientName"
                  style={{
                    display: "block",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#5f259f",
                    marginBottom: 6,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                  }}
                >
                  Recipient Name
                </label>
                <div
                  style={{
                    position: "relative",
                    borderRadius: 12,
                    border: errors.recipientName
                      ? "1.5px solid #e74c3c"
                      : "1.5px solid #e8e4f0",
                    background: "#faf9fc",
                    transition: "border-color 0.2s",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      left: 12,
                      color: "#9a8ab0",
                      display: "flex",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                  </div>
                  <input
                    id="recipientName"
                    type="text"
                    data-ocid="payment.recipient_input"
                    value={recipientName}
                    onChange={(e) => {
                      setRecipientName(e.target.value);
                      if (errors.recipientName)
                        setErrors((prev) => ({ ...prev, recipientName: "" }));
                    }}
                    placeholder="e.g. Rahul Sharma"
                    autoComplete="name"
                    style={{
                      width: "100%",
                      height: 48,
                      paddingLeft: 38,
                      paddingRight: 14,
                      background: "transparent",
                      border: "none",
                      outline: "none",
                      fontSize: 15,
                      fontFamily: "Sora, sans-serif",
                      color: "#1a0d2e",
                    }}
                  />
                </div>
                {errors.recipientName && (
                  <p
                    style={{
                      color: "#e74c3c",
                      fontSize: 11,
                      marginTop: 5,
                      fontWeight: 500,
                    }}
                    data-ocid="payment.error_state"
                  >
                    {errors.recipientName}
                  </p>
                )}
              </div>

              {/* UPI ID */}
              <div style={{ marginBottom: 16 }}>
                <label
                  htmlFor="upiId"
                  style={{
                    display: "block",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#5f259f",
                    marginBottom: 6,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                  }}
                >
                  UPI ID
                </label>
                <div
                  style={{
                    position: "relative",
                    borderRadius: 12,
                    border: "1.5px solid #e8e4f0",
                    background: "#faf9fc",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      left: 12,
                      color: "#9a8ab0",
                      display: "flex",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <rect x="2" y="4" width="20" height="16" rx="2" />
                      <path d="M7 15h0M2 9.5h20" />
                    </svg>
                  </div>
                  <input
                    id="upiId"
                    type="text"
                    data-ocid="payment.upi_input"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="e.g. name@upi"
                    autoComplete="off"
                    style={{
                      width: "100%",
                      height: 48,
                      paddingLeft: 38,
                      paddingRight: 14,
                      background: "transparent",
                      border: "none",
                      outline: "none",
                      fontSize: 15,
                      fontFamily: "Geist Mono, monospace",
                      color: "#1a0d2e",
                    }}
                  />
                </div>
              </div>

              {/* Amount */}
              <div style={{ marginBottom: 16 }}>
                <label
                  htmlFor="amount"
                  style={{
                    display: "block",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#5f259f",
                    marginBottom: 6,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                  }}
                >
                  Amount
                </label>
                <div
                  style={{
                    position: "relative",
                    borderRadius: 12,
                    border: errors.amount
                      ? "1.5px solid #e74c3c"
                      : "1.5px solid #e8e4f0",
                    background: "#faf9fc",
                    display: "flex",
                    alignItems: "center",
                    transition: "border-color 0.2s",
                  }}
                >
                  <span
                    style={{
                      position: "absolute",
                      left: 14,
                      fontSize: 18,
                      fontWeight: 700,
                      color: "#5f259f",
                      fontFamily: "Bricolage Grotesque, sans-serif",
                    }}
                  >
                    ₹
                  </span>
                  <input
                    id="amount"
                    type="number"
                    inputMode="decimal"
                    data-ocid="payment.amount_input"
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      if (errors.amount)
                        setErrors((prev) => ({ ...prev, amount: "" }));
                    }}
                    placeholder="0.00"
                    min="0"
                    style={{
                      width: "100%",
                      height: 56,
                      paddingLeft: 36,
                      paddingRight: 14,
                      background: "transparent",
                      border: "none",
                      outline: "none",
                      fontSize: 22,
                      fontFamily: "Bricolage Grotesque, sans-serif",
                      fontWeight: 800,
                      color: "#1a0d2e",
                      letterSpacing: "-0.5px",
                    }}
                  />
                </div>
                {errors.amount && (
                  <p
                    style={{
                      color: "#e74c3c",
                      fontSize: 11,
                      marginTop: 5,
                      fontWeight: 500,
                    }}
                    data-ocid="payment.error_state"
                  >
                    {errors.amount}
                  </p>
                )}
              </div>

              {/* Note */}
              <div style={{ marginBottom: 4 }}>
                <label
                  htmlFor="note"
                  style={{
                    display: "block",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "#5f259f",
                    marginBottom: 6,
                    textTransform: "uppercase",
                    letterSpacing: "0.06em",
                  }}
                >
                  Note{" "}
                  <span
                    style={{
                      color: "#9a8ab0",
                      fontWeight: 400,
                      textTransform: "none",
                      letterSpacing: "normal",
                    }}
                  >
                    (optional)
                  </span>
                </label>
                <div
                  style={{
                    position: "relative",
                    borderRadius: 12,
                    border: "1.5px solid #e8e4f0",
                    background: "#faf9fc",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      left: 12,
                      color: "#9a8ab0",
                      display: "flex",
                    }}
                  >
                    <svg
                      aria-hidden="true"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                  </div>
                  <input
                    id="note"
                    type="text"
                    data-ocid="payment.note_input"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Add a message"
                    style={{
                      width: "100%",
                      height: 48,
                      paddingLeft: 38,
                      paddingRight: 14,
                      background: "transparent",
                      border: "none",
                      outline: "none",
                      fontSize: 15,
                      fontFamily: "Sora, sans-serif",
                      color: "#1a0d2e",
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Quick amount chips */}
            <div
              style={{
                animation: "slide-up-fade 0.35s ease-out 0.1s both",
                marginTop: 14,
              }}
            >
              <p style={{ color: "#9a8ab0", fontSize: 12, marginBottom: 8 }}>
                Quick amounts
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {[100, 500, 1000, 2000, 5000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmount(String(val))}
                    style={{
                      padding: "7px 14px",
                      borderRadius: 20,
                      border:
                        amount === String(val)
                          ? "1.5px solid #5f259f"
                          : "1.5px solid #ddd8ea",
                      background:
                        amount === String(val)
                          ? "rgba(95, 37, 159, 0.08)"
                          : "white",
                      color: amount === String(val) ? "#5f259f" : "#5a4a6a",
                      fontSize: 13,
                      fontWeight: 600,
                      cursor: "pointer",
                      fontFamily: "Sora, sans-serif",
                      transition: "all 0.15s",
                    }}
                  >
                    ₹{val.toLocaleString("en-IN")}
                  </button>
                ))}
              </div>
            </div>

            {/* Pay Now button */}
            <button
              type="button"
              data-ocid="payment.submit_button"
              onClick={handlePay}
              style={{
                marginTop: 20,
                width: "100%",
                padding: "16px",
                borderRadius: 14,
                background: "linear-gradient(135deg, #5f259f, #8b3fc4)",
                border: "none",
                color: "white",
                fontSize: 17,
                fontWeight: 800,
                cursor: "pointer",
                fontFamily: "Bricolage Grotesque, sans-serif",
                letterSpacing: "-0.3px",
                boxShadow: "0 6px 24px rgba(95, 37, 159, 0.4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                animation: "slide-up-fade 0.35s ease-out 0.15s both",
                transition: "transform 0.12s, box-shadow 0.12s",
              }}
              onMouseDown={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform =
                  "scale(0.98)";
                (e.currentTarget as HTMLButtonElement).style.boxShadow =
                  "0 2px 12px rgba(95, 37, 159, 0.3)";
              }}
              onMouseUp={(e) => {
                (e.currentTarget as HTMLButtonElement).style.transform =
                  "scale(1)";
                (e.currentTarget as HTMLButtonElement).style.boxShadow =
                  "0 6px 24px rgba(95, 37, 159, 0.4)";
              }}
            >
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2.5"
              >
                <path d="M12 2L4 6v6c0 5.25 3.5 10.15 8 11.5C16.5 22.15 20 17.25 20 12V6L12 2z" />
              </svg>
              Pay Now
            </button>

            {/* Secure note */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                marginTop: 12,
                color: "#9a8ab0",
                fontSize: 12,
                animation: "slide-up-fade 0.35s ease-out 0.2s both",
              }}
            >
              <svg
                aria-hidden="true"
                width="12"
                height="12"
                viewBox="0 0 24 24"
                fill="none"
              >
                <path
                  d="M12 2L4 6v6c0 5.25 3.5 10.15 8 11.5C16.5 22.15 20 17.25 20 12V6L12 2z"
                  fill="#9a8ab0"
                />
              </svg>
              <span>256-bit SSL · Secured by NPCI BHIM UPI</span>
            </div>

            {/* Footer */}
            <footer
              style={{
                textAlign: "center",
                marginTop: 28,
                paddingBottom: 8,
                color: "#9a8ab0",
                fontSize: 11,
              }}
            >
              © {new Date().getFullYear()}. Built with ♥ using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "#5f259f", fontWeight: 600 }}
              >
                caffeine.ai
              </a>
            </footer>
          </div>
        </main>
      </div>
    </>
  );
}
