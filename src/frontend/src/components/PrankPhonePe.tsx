import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  Battery,
  CheckCircle2,
  Phone,
  QrCode,
  Shield,
  Signal,
  Store,
  Wifi,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";

// ── Types ─────────────────────────────────────────────────
type Screen =
  | "home"
  | "qr_scan"
  | "qr_confirm"
  | "qr_amount"
  | "number_input"
  | "number_verifying"
  | "number_confirm"
  | "number_amount"
  | "processing"
  | "success";

type Mode = "qr" | "number";

const CORNER_POSITIONS = [
  "top-0 left-0",
  "top-0 right-0 rotate-90",
  "bottom-0 right-0 rotate-180",
  "bottom-0 left-0 -rotate-90",
] as const;

const RIPPLE_DELAYS = [0, 0.3, 0.6] as const;

function generateUpiRef(): string {
  return Array.from({ length: 12 }, () => Math.floor(Math.random() * 10)).join(
    "",
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(" ");
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.slice(0, 2).toUpperCase();
}

function formatTimestamp(): string {
  const now = new Date();
  return now.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

const FAKE_NAMES = [
  "Raj Medical Store",
  "Krishna Mart",
  "Sharma Grocery",
  "Gupta Electronics",
  "Om Bakery",
];

const USER_NAMES = [
  "Rahul Sharma",
  "Priya Patel",
  "Amit Kumar",
  "Sneha Singh",
  "Rohit Verma",
];

// ── Status Bar ────────────────────────────────────────────
function StatusBar() {
  return (
    <div className="flex items-center justify-between px-4 py-1 text-white text-xs">
      <span className="font-semibold">
        {new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })}
      </span>
      <div className="flex items-center gap-1.5">
        <Signal size={12} />
        <Wifi size={12} />
        <Battery size={14} />
      </div>
    </div>
  );
}

// ── PhonePe Header ────────────────────────────────────────
function PhonePeHeader({
  onBack,
  title,
}: { onBack?: () => void; title?: string }) {
  return (
    <div className="bg-phonepay-header text-white">
      <StatusBar />
      <div className="flex items-center gap-3 px-4 pb-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="p-1 hover:bg-white/10 rounded-full transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
        )}
        {title ? (
          <span className="font-semibold text-base">{title}</span>
        ) : (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-white rounded-full flex items-center justify-center">
              <span className="text-[10px] font-black text-purple-700">Pe</span>
            </div>
            <span className="font-display font-bold text-xl tracking-tight">
              PhonePe
            </span>
            <span className="text-[9px] bg-white/20 border border-white/30 rounded px-1.5 py-0.5 font-medium uppercase tracking-wide">
              UPI
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

// ── QR Scanner Screen ─────────────────────────────────────
function QRScannerScreen({
  onBack,
  onScanned,
}: { onBack: () => void; onScanned: () => void }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setTimeout(onScanned, 200);
          return 100;
        }
        return p + 5;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [onScanned]);

  return (
    <div className="flex flex-col h-full bg-gray-950">
      <PhonePeHeader onBack={onBack} title="Scan QR Code" />
      <div className="flex-1 flex flex-col items-center justify-center p-6 gap-6">
        {/* Viewfinder */}
        <div data-ocid="qr.scan_canvas_target" className="relative w-64 h-64">
          {/* Corner brackets */}
          {CORNER_POSITIONS.map((pos) => (
            <div key={pos} className={`absolute ${pos} w-10 h-10`}>
              <div className="absolute top-0 left-0 w-full h-0.5 bg-phonepay-accent" />
              <div className="absolute top-0 left-0 h-full w-0.5 bg-phonepay-accent" />
            </div>
          ))}

          {/* Grid overlay — static decorative element */}
          <div
            aria-hidden="true"
            className="absolute inset-2 grid grid-cols-4 grid-rows-4 opacity-10"
          >
            {[
              "c0",
              "c1",
              "c2",
              "c3",
              "c4",
              "c5",
              "c6",
              "c7",
              "c8",
              "c9",
              "c10",
              "c11",
              "c12",
              "c13",
              "c14",
              "c15",
            ].map((id) => (
              <div key={id} className="border border-gray-400" />
            ))}
          </div>

          {/* Scan line */}
          <motion.div
            className="absolute inset-x-2 h-0.5 bg-phonepay-accent shadow-[0_0_8px_oklch(0.65_0.22_305)]"
            animate={{ top: ["10%", "88%", "10%"] }}
            transition={{
              duration: 2,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          />

          {/* Inner dark overlay */}
          <div className="absolute inset-0 bg-black/30 rounded" />
        </div>

        <div className="text-center">
          <motion.p
            className="text-white font-medium text-base"
            animate={{ opacity: [1, 0.5, 1] }}
            transition={{ duration: 1.2, repeat: Number.POSITIVE_INFINITY }}
          >
            Scanning...
          </motion.p>
          <p className="text-gray-400 text-sm mt-1">
            Hold QR code steady inside the frame
          </p>
        </div>

        {/* Progress */}
        <div className="w-64">
          <div className="h-1 bg-gray-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-phonepay-accent rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-gray-500 text-xs text-center mt-1.5">
            {progress}% scanned
          </p>
        </div>
      </div>
    </div>
  );
}

// ── QR Confirm Screen ────────────────────────────────────
function QRConfirmScreen({
  merchantName,
  onBack,
  onProceed,
}: {
  merchantName: string;
  onBack: () => void;
  onProceed: () => void;
}) {
  return (
    <div className="flex flex-col h-full bg-background">
      <PhonePeHeader onBack={onBack} title="QR Scanned" />
      <div className="flex-1 flex flex-col items-center justify-center p-6 gap-6">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 280, damping: 20 }}
          className="flex flex-col items-center gap-4"
        >
          {/* Green checkmark */}
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 size={44} className="text-green-500" />
            </div>
            <motion.div
              className="absolute inset-0 rounded-full border-2 border-green-400"
              animate={{ scale: [1, 1.4], opacity: [0.6, 0] }}
              transition={{ duration: 1.2, repeat: Number.POSITIVE_INFINITY }}
            />
          </div>

          <div className="text-center">
            <p className="text-green-600 font-semibold text-base">
              QR Scanned Successfully!
            </p>
            <div className="flex items-center gap-2 justify-center mt-3">
              <Store size={18} className="text-muted-foreground" />
              <span className="font-display font-bold text-xl text-foreground">
                {merchantName}
              </span>
            </div>
            <p className="text-muted-foreground text-sm mt-1">
              Verified Merchant · UPI ID:{" "}
              {merchantName.replace(/\s+/g, "").toLowerCase()}@upi
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
            <Shield size={14} className="text-green-600" />
            <span className="text-green-700 text-xs">
              NPCI Verified Merchant
            </span>
          </div>
        </motion.div>

        <Button
          data-ocid="qr.proceed_button"
          onClick={onProceed}
          className="w-full bg-phonepay-btn hover:bg-phonepay-btn-hover text-white font-semibold py-3 rounded-xl text-base"
        >
          Proceed to Pay
        </Button>
      </div>
    </div>
  );
}

// ── Amount Entry Screen ──────────────────────────────────
function AmountScreen({
  recipientName,
  mode,
  onBack,
  onPay,
}: {
  recipientName: string;
  mode: Mode;
  onBack: () => void;
  onPay: (amount: string) => void;
}) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const amountOcid = mode === "qr" ? "qr.amount_input" : "number.amount_input";
  const payOcid = mode === "qr" ? "qr.pay_button" : "number.pay_button";

  return (
    <div className="flex flex-col h-full bg-background">
      <PhonePeHeader onBack={onBack} title="Enter Amount" />
      <div className="flex-1 flex flex-col p-5 gap-5">
        {/* Recipient */}
        <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-3 card-shadow">
          <div className="w-11 h-11 rounded-full bg-phonepay-avatar flex items-center justify-center text-white font-bold text-sm">
            {getInitials(recipientName)}
          </div>
          <div>
            <p className="font-semibold text-foreground text-sm">
              {recipientName}
            </p>
            <p className="text-muted-foreground text-xs">UPI Payment</p>
          </div>
        </div>

        {/* Amount Input */}
        <div className="bg-card border border-border rounded-xl p-5 card-shadow">
          <p className="text-muted-foreground text-xs uppercase tracking-widest mb-3">
            Enter Amount
          </p>
          <div className="flex items-center gap-2">
            <span className="text-4xl font-display font-bold text-foreground">
              ₹
            </span>
            <Input
              data-ocid={amountOcid}
              type="number"
              placeholder="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="border-0 border-b-2 border-border rounded-none text-4xl font-display font-bold text-foreground bg-transparent focus-visible:ring-0 focus-visible:border-primary p-0 h-auto"
              inputMode="numeric"
            />
          </div>
          <div className="h-px bg-border mt-2" />
          <Input
            placeholder="Add a note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="border-0 mt-3 text-sm text-muted-foreground bg-transparent focus-visible:ring-0 p-0 h-auto placeholder:text-muted-foreground/60"
          />
        </div>

        {/* Quick amounts */}
        <div className="flex gap-2">
          {["100", "500", "1000", "2000"].map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setAmount(q)}
              className="flex-1 py-2 bg-card border border-border rounded-lg text-sm font-medium text-foreground hover:bg-accent hover:border-primary transition-colors"
            >
              ₹{q}
            </button>
          ))}
        </div>

        <div className="flex-1" />

        <Button
          data-ocid={payOcid}
          onClick={() => amount && Number(amount) > 0 && onPay(amount)}
          disabled={!amount || Number(amount) <= 0}
          className="w-full bg-phonepay-btn hover:bg-phonepay-btn-hover text-white font-semibold py-3.5 rounded-xl text-base disabled:opacity-40"
        >
          Pay ₹{amount || "0"}
        </Button>

        <p className="text-center text-muted-foreground text-xs">
          Secured by UPI · NPCI
        </p>
      </div>
    </div>
  );
}

// ── Number Input Screen ─────────────────────────────────
function NumberInputScreen({
  onBack,
  onVerify,
}: { onBack: () => void; onVerify: (phone: string) => void }) {
  const [phone, setPhone] = useState("");
  const phoneInputId = useId();

  return (
    <div className="flex flex-col h-full bg-background">
      <PhonePeHeader onBack={onBack} title="Send Money" />
      <div className="flex-1 flex flex-col p-5 gap-6">
        <div>
          <h2 className="font-display font-bold text-xl text-foreground">
            Enter Mobile Number
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            or UPI ID to send money
          </p>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 card-shadow">
          <label
            htmlFor={phoneInputId}
            className="text-xs text-muted-foreground uppercase tracking-widest block mb-3"
          >
            Mobile / UPI ID
          </label>
          <div className="flex items-center gap-3">
            <Phone size={18} className="text-muted-foreground flex-shrink-0" />
            <Input
              id={phoneInputId}
              data-ocid="number.phone_input"
              type="tel"
              placeholder="Enter 10-digit number or UPI ID"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="border-0 border-b border-border rounded-none focus-visible:ring-0 focus-visible:border-primary p-0 h-auto text-base text-foreground bg-transparent"
              inputMode="tel"
              maxLength={30}
            />
          </div>
        </div>

        {/* Recent contacts */}
        <div>
          <p className="text-xs text-muted-foreground uppercase tracking-widest mb-3">
            Recent Contacts
          </p>
          <div className="flex gap-4">
            {["Raj", "Priya", "Amit"].map((name) => (
              <button
                key={name}
                type="button"
                onClick={() =>
                  setPhone(
                    `98${Math.floor(10000000 + Math.random() * 89999999)}`,
                  )
                }
                className="flex flex-col items-center gap-1.5"
              >
                <div className="w-12 h-12 rounded-full bg-phonepay-avatar flex items-center justify-center text-white font-bold text-sm">
                  {name[0]}
                </div>
                <span className="text-xs text-foreground">{name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1" />

        <Button
          data-ocid="number.verify_button"
          onClick={() => phone.length >= 6 && onVerify(phone)}
          disabled={phone.length < 6}
          className="w-full bg-phonepay-btn hover:bg-phonepay-btn-hover text-white font-semibold py-3.5 rounded-xl text-base disabled:opacity-40"
        >
          Verify & Continue
        </Button>
      </div>
    </div>
  );
}

// ── Number Verifying Screen ──────────────────────────────
function NumberVerifyingScreen() {
  return (
    <div className="flex flex-col h-full bg-background">
      <PhonePeHeader title="Verifying..." />
      <div className="flex-1 flex flex-col items-center justify-center gap-6 p-6">
        <div className="relative">
          <motion.div
            className="w-20 h-20 rounded-full border-4 border-phonepay-accent border-t-transparent"
            animate={{ rotate: 360 }}
            transition={{
              duration: 0.9,
              repeat: Number.POSITIVE_INFINITY,
              ease: "linear",
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <Shield size={24} className="text-primary" />
          </div>
        </div>
        <div className="text-center">
          <p className="font-semibold text-foreground text-base">
            Verifying UPI ID...
          </p>
          <p className="text-muted-foreground text-sm mt-1">
            Connecting to NPCI servers
          </p>
        </div>
        {["Fetching UPI details", "Validating account", "Checking limits"].map(
          (step, i) => (
            <motion.div
              key={step}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.4 }}
              className="flex items-center gap-2 text-sm text-muted-foreground"
            >
              <motion.div
                className="w-1.5 h-1.5 rounded-full bg-primary"
                animate={{ opacity: [0.4, 1, 0.4] }}
                transition={{
                  duration: 1,
                  repeat: Number.POSITIVE_INFINITY,
                  delay: i * 0.4,
                }}
              />
              {step}
            </motion.div>
          ),
        )}
      </div>
    </div>
  );
}

// ── Number Confirm Screen ───────────────────────────────
function NumberConfirmScreen({
  phone,
  contactName,
  onBack,
  onProceed,
}: {
  phone: string;
  contactName: string;
  onBack: () => void;
  onProceed: () => void;
}) {
  return (
    <div className="flex flex-col h-full bg-background">
      <PhonePeHeader onBack={onBack} title="Contact Verified" />
      <div className="flex-1 flex flex-col items-center justify-center p-6 gap-6">
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 280, damping: 20 }}
          className="flex flex-col items-center gap-4"
        >
          {/* Avatar */}
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-phonepay-avatar flex items-center justify-center text-white font-bold text-2xl">
              {getInitials(contactName)}
            </div>
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-green-500 border-2 border-background flex items-center justify-center">
              <CheckCircle2 size={14} className="text-white" />
            </div>
            <motion.div
              className="absolute inset-0 rounded-full border-2 border-green-400"
              animate={{ scale: [1, 1.4], opacity: [0.6, 0] }}
              transition={{ duration: 1.2, repeat: Number.POSITIVE_INFINITY }}
            />
          </div>

          <div className="text-center">
            <p className="font-display font-bold text-xl text-foreground">
              {contactName}
            </p>
            <p className="text-muted-foreground text-sm mt-0.5">{phone}</p>
            <p className="text-muted-foreground text-xs mt-1">
              {phone.replace(/\D/g, "").slice(-4)}@ybl · PhonePe UPI
            </p>
          </div>

          <div className="flex items-center gap-1.5 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
            <CheckCircle2 size={14} className="text-green-600" />
            <span className="text-green-700 text-xs">
              Account Verified · Active
            </span>
          </div>
        </motion.div>

        <Button
          data-ocid="number.proceed_button"
          onClick={onProceed}
          className="w-full bg-phonepay-btn hover:bg-phonepay-btn-hover text-white font-semibold py-3 rounded-xl text-base"
        >
          Proceed to Pay
        </Button>
      </div>
    </div>
  );
}

// ── Processing Screen ───────────────────────────────────
const PROCESSING_STEPS = [
  { label: "Connecting to bank...", icon: "🔗" },
  { label: "Verifying UPI PIN...", icon: "🔐" },
  { label: "Transferring funds...", icon: "💸" },
  { label: "Finalizing transaction...", icon: "✅" },
];

function ProcessingScreen({
  amount,
  recipient,
  onDone,
}: { amount: string; recipient: string; onDone: () => void }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    PROCESSING_STEPS.forEach((_, i) => {
      if (i > 0) {
        timers.push(setTimeout(() => setStep(i), i * 700));
      }
    });
    timers.push(setTimeout(onDone, PROCESSING_STEPS.length * 700 + 300));
    return () => timers.forEach(clearTimeout);
  }, [onDone]);

  return (
    <div
      data-ocid="processing.loading_state"
      className="flex flex-col h-full bg-phonepay-header items-center justify-center p-6 gap-8"
    >
      {/* Spinner */}
      <div className="relative">
        <motion.div
          className="w-24 h-24 rounded-full border-4 border-white/30 border-t-white"
          animate={{ rotate: 360 }}
          transition={{
            duration: 0.8,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
        />
        <motion.div
          className="absolute inset-3 rounded-full border-4 border-white/20 border-b-white/60"
          animate={{ rotate: -360 }}
          transition={{
            duration: 1.2,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
          }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-white text-2xl">₹</span>
        </div>
      </div>

      <div className="text-center">
        <p className="text-white/70 text-sm">Sending</p>
        <p className="text-white font-display font-bold text-3xl mt-0.5">
          ₹{amount}
        </p>
        <p className="text-white/60 text-sm mt-1">to {recipient}</p>
      </div>

      {/* Steps */}
      <div className="w-full max-w-xs flex flex-col gap-3">
        {PROCESSING_STEPS.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: i <= step ? 1 : 0.3, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex items-center gap-3"
          >
            <div
              className={`w-7 h-7 rounded-full flex items-center justify-center text-sm transition-all duration-300 ${
                i < step
                  ? "bg-green-400"
                  : i === step
                    ? "bg-white/30 animate-pulse"
                    : "bg-white/10"
              }`}
            >
              {i < step ? "✓" : s.icon}
            </div>
            <span
              className={`text-sm font-medium transition-colors duration-300 ${
                i <= step ? "text-white" : "text-white/40"
              }`}
            >
              {s.label}
            </span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ── Success Screen ───────────────────────────────────────
function SuccessScreen({
  amount,
  recipient,
  onDone,
}: {
  amount: string;
  recipient: string;
  onDone: () => void;
}) {
  const upiRef = useRef(generateUpiRef());
  const timestamp = useRef(formatTimestamp());

  return (
    <motion.div
      data-ocid="success.success_state"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col h-full bg-phonepay-header"
    >
      <StatusBar />
      <div className="flex-1 flex flex-col items-center justify-center p-6 gap-6">
        {/* Checkmark */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{
            type: "spring",
            stiffness: 220,
            damping: 15,
            delay: 0.1,
          }}
          className="relative"
        >
          <div className="w-24 h-24 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 18,
                delay: 0.3,
              }}
            >
              <CheckCircle2 size={52} className="text-white" />
            </motion.div>
          </div>
          {/* Ripple rings */}
          {RIPPLE_DELAYS.map((delay) => (
            <motion.div
              key={delay}
              className="absolute inset-0 rounded-full border-2 border-white/30"
              animate={{ scale: [1, 1.8], opacity: [0.4, 0] }}
              transition={{
                duration: 1.5,
                repeat: Number.POSITIVE_INFINITY,
                delay,
              }}
            />
          ))}
        </motion.div>

        {/* Amount */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-center"
        >
          <p className="text-white/70 text-sm font-medium">
            Payment Successful!
          </p>
          <p className="text-white font-display font-black text-5xl mt-1">
            ₹{amount}
          </p>
          <p className="text-white/80 text-base mt-2">{recipient}</p>
        </motion.div>

        {/* Receipt card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
          className="w-full bg-white/10 border border-white/20 rounded-2xl p-4 backdrop-blur-sm"
        >
          {[
            { label: "UPI Reference", value: upiRef.current },
            { label: "Bank", value: "HDFC Bank" },
            { label: "Date & Time", value: timestamp.current },
            { label: "Payment Mode", value: "UPI" },
          ].map(({ label, value }) => (
            <div
              key={label}
              className="flex justify-between items-center py-2 border-b border-white/10 last:border-0"
            >
              <span className="text-white/60 text-xs">{label}</span>
              <span className="text-white text-xs font-medium font-mono-tech">
                {value}
              </span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Bottom actions */}
      <div className="p-5 flex flex-col gap-3">
        <Button
          data-ocid="success.done_button"
          onClick={onDone}
          className="w-full bg-white text-primary hover:bg-white/90 font-bold py-3.5 rounded-xl text-base"
        >
          Done
        </Button>
        <p className="text-center text-white/50 text-xs">
          Take a screenshot to share
        </p>
        <p className="text-center text-white/30 text-xs">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </motion.div>
  );
}

// ── Recent Transactions (static) ───────────────────────────
const RECENT_TRANSACTIONS = [
  {
    name: "Raj Medical Store",
    amount: "₹450",
    time: "Today, 9:12 AM",
    color: "bg-red-100 text-red-600",
  },
  {
    name: "Priya Sharma",
    amount: "₹1,200",
    time: "Yesterday",
    color: "bg-blue-100 text-blue-600",
  },
  {
    name: "Gupta Kirana",
    amount: "₹85",
    time: "2 days ago",
    color: "bg-green-100 text-green-600",
  },
] as const;

// ── Home Screen ─────────────────────────────────────────
function HomeScreen({
  onQR,
  onNumber,
}: { onQR: () => void; onNumber: () => void }) {
  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header */}
      <div className="bg-phonepay-header">
        <StatusBar />
        <div className="px-5 pb-5">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
              <span className="text-xs font-black text-purple-700">Pe</span>
            </div>
            <span className="font-display font-bold text-2xl text-white tracking-tight">
              PhonePe
            </span>
            <span className="text-[9px] bg-white/20 border border-white/30 rounded px-1.5 py-0.5 font-semibold uppercase tracking-wide text-white">
              UPI
            </span>
          </div>

          {/* Balance */}
          <div className="bg-white/10 border border-white/20 rounded-xl p-3 flex justify-between items-center">
            <div>
              <p className="text-white/60 text-xs">Account Balance</p>
              <p className="text-white font-display font-bold text-xl">
                ₹12,540.00
              </p>
            </div>
            <div className="text-right">
              <p className="text-white/60 text-xs">HDFC Bank</p>
              <p className="text-white/80 text-xs">••••7821</p>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 p-5 flex flex-col gap-5 overflow-y-auto">
        <div>
          <p className="text-muted-foreground text-xs uppercase tracking-widest mb-3">
            Send Money
          </p>
          <div className="grid grid-cols-2 gap-3">
            {/* QR Card */}
            <motion.button
              type="button"
              data-ocid="home.qr_button"
              whileTap={{ scale: 0.96 }}
              whileHover={{ scale: 1.02 }}
              onClick={onQR}
              className="bg-card border border-border rounded-2xl p-5 flex flex-col items-center gap-3 card-shadow hover:border-primary transition-colors text-left"
            >
              <div className="w-14 h-14 rounded-2xl bg-phonepay-light flex items-center justify-center">
                <QrCode size={28} className="text-primary" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-foreground text-sm">Scan QR</p>
                <p className="text-muted-foreground text-xs mt-0.5">
                  Pay any merchant
                </p>
              </div>
            </motion.button>

            {/* Number Card */}
            <motion.button
              type="button"
              data-ocid="home.number_button"
              whileTap={{ scale: 0.96 }}
              whileHover={{ scale: 1.02 }}
              onClick={onNumber}
              className="bg-card border border-border rounded-2xl p-5 flex flex-col items-center gap-3 card-shadow hover:border-primary transition-colors text-left"
            >
              <div className="w-14 h-14 rounded-2xl bg-phonepay-light flex items-center justify-center">
                <Phone size={28} className="text-primary" />
              </div>
              <div className="text-center">
                <p className="font-semibold text-foreground text-sm">
                  Send Money
                </p>
                <p className="text-muted-foreground text-xs mt-0.5">
                  To number / UPI ID
                </p>
              </div>
            </motion.button>
          </div>
        </div>

        {/* Recent transactions */}
        <div>
          <p className="text-muted-foreground text-xs uppercase tracking-widest mb-3">
            Recent Transactions
          </p>
          <div className="flex flex-col gap-2">
            {RECENT_TRANSACTIONS.map((tx) => (
              <div
                key={tx.name}
                className="bg-card border border-border rounded-xl p-3 flex items-center gap-3 card-shadow"
              >
                <div
                  className={`w-9 h-9 rounded-full ${tx.color} flex items-center justify-center font-bold text-sm`}
                >
                  {tx.name[0]}
                </div>
                <div className="flex-1">
                  <p className="text-foreground text-sm font-medium">
                    {tx.name}
                  </p>
                  <p className="text-muted-foreground text-xs">{tx.time}</p>
                </div>
                <p className="text-red-500 text-sm font-semibold">
                  -{tx.amount}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <p className="text-center text-muted-foreground text-xs">
          © {new Date().getFullYear()}. Built with ♥ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-primary"
          >
            caffeine.ai
          </a>
        </p>
      </div>
    </div>
  );
}

// ── Root Component ───────────────────────────────────────
export default function PrankPhonePe() {
  const [screen, setScreen] = useState<Screen>("home");
  const [amount, setAmount] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [phone, setPhone] = useState("");
  const merchantName = useRef(
    FAKE_NAMES[Math.floor(Math.random() * FAKE_NAMES.length)],
  );

  function reset() {
    setScreen("home");
    setAmount("");
    setRecipientName("");
    setPhone("");
    merchantName.current =
      FAKE_NAMES[Math.floor(Math.random() * FAKE_NAMES.length)];
  }

  function handleQRScanned() {
    setRecipientName(merchantName.current);
    setScreen("qr_confirm");
  }

  function handleNumberVerify(ph: string) {
    setPhone(ph);
    setScreen("number_verifying");
    const name = USER_NAMES[Math.floor(Math.random() * USER_NAMES.length)];
    setTimeout(() => {
      setRecipientName(name);
      setScreen("number_confirm");
    }, 1800);
  }

  function handlePay(amt: string) {
    setAmount(amt);
    setScreen("processing");
  }

  const slideVariants = {
    initial: { opacity: 0, x: 24 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -24 },
  };

  return (
    <div className="min-h-screen bg-gray-200 flex items-center justify-center p-4">
      {/* Phone frame */}
      <div
        className="relative bg-background overflow-hidden"
        style={{
          width: "min(100%, 390px)",
          height: "min(100vh, 780px)",
          borderRadius: "2.5rem",
          boxShadow:
            "0 32px 80px rgba(0,0,0,0.35), 0 0 0 1px rgba(0,0,0,0.08), inset 0 0 0 1px rgba(255,255,255,0.12)",
        }}
      >
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-7 bg-gray-950 rounded-b-2xl z-50" />

        <AnimatePresence mode="wait">
          {screen === "home" && (
            <motion.div
              key="home"
              {...slideVariants}
              transition={{ duration: 0.22 }}
              className="absolute inset-0"
            >
              <HomeScreen
                onQR={() => setScreen("qr_scan")}
                onNumber={() => setScreen("number_input")}
              />
            </motion.div>
          )}

          {screen === "qr_scan" && (
            <motion.div
              key="qr_scan"
              {...slideVariants}
              transition={{ duration: 0.22 }}
              className="absolute inset-0"
            >
              <QRScannerScreen
                onBack={() => setScreen("home")}
                onScanned={handleQRScanned}
              />
            </motion.div>
          )}

          {screen === "qr_confirm" && (
            <motion.div
              key="qr_confirm"
              {...slideVariants}
              transition={{ duration: 0.22 }}
              className="absolute inset-0"
            >
              <QRConfirmScreen
                merchantName={merchantName.current}
                onBack={() => setScreen("qr_scan")}
                onProceed={() => setScreen("qr_amount")}
              />
            </motion.div>
          )}

          {screen === "qr_amount" && (
            <motion.div
              key="qr_amount"
              {...slideVariants}
              transition={{ duration: 0.22 }}
              className="absolute inset-0"
            >
              <AmountScreen
                recipientName={recipientName}
                mode="qr"
                onBack={() => setScreen("qr_confirm")}
                onPay={handlePay}
              />
            </motion.div>
          )}

          {screen === "number_input" && (
            <motion.div
              key="number_input"
              {...slideVariants}
              transition={{ duration: 0.22 }}
              className="absolute inset-0"
            >
              <NumberInputScreen
                onBack={() => setScreen("home")}
                onVerify={handleNumberVerify}
              />
            </motion.div>
          )}

          {screen === "number_verifying" && (
            <motion.div
              key="number_verifying"
              {...slideVariants}
              transition={{ duration: 0.22 }}
              className="absolute inset-0"
            >
              <NumberVerifyingScreen />
            </motion.div>
          )}

          {screen === "number_confirm" && (
            <motion.div
              key="number_confirm"
              {...slideVariants}
              transition={{ duration: 0.22 }}
              className="absolute inset-0"
            >
              <NumberConfirmScreen
                phone={phone}
                contactName={recipientName}
                onBack={() => setScreen("number_input")}
                onProceed={() => setScreen("number_amount")}
              />
            </motion.div>
          )}

          {screen === "number_amount" && (
            <motion.div
              key="number_amount"
              {...slideVariants}
              transition={{ duration: 0.22 }}
              className="absolute inset-0"
            >
              <AmountScreen
                recipientName={recipientName}
                mode="number"
                onBack={() => setScreen("number_confirm")}
                onPay={handlePay}
              />
            </motion.div>
          )}

          {screen === "processing" && (
            <motion.div
              key="processing"
              {...slideVariants}
              transition={{ duration: 0.22 }}
              className="absolute inset-0"
            >
              <ProcessingScreen
                amount={amount}
                recipient={recipientName}
                onDone={() => setScreen("success")}
              />
            </motion.div>
          )}

          {screen === "success" && (
            <motion.div
              key="success"
              {...slideVariants}
              transition={{ duration: 0.22 }}
              className="absolute inset-0"
            >
              <SuccessScreen
                amount={amount}
                recipient={recipientName}
                onDone={reset}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
