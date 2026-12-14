"use client";

import { useState, useEffect, Suspense } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Copy,
  RefreshCw,
  Sparkles,
  MessageSquareQuote,
  Zap,
  Check,
  Briefcase,
  Smile,
  Rocket,
  Scissors
} from "lucide-react";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import { isAxiosError } from "axios";
import { useSearchParams } from "next/navigation";

const tones = [
  { id: "professional", label: "Professional", icon: Briefcase },
  { id: "friendly", label: "Friendly", icon: Smile },
  { id: "urgent", label: "Urgent", icon: Rocket },
  { id: "concise", label: "Concise", icon: Scissors },
];

function DashboardContent() {
  const searchParams = useSearchParams();
  // useSearchParams keeps this component out of the server render, so sessionStorage is always there
  const [inputEmail, setInputEmail] = useState(() =>
    (searchParams.get("templateId") && sessionStorage.getItem("inboox.templateContent")) || ""
  );
  const [selectedTone, setSelectedTone] = useState("professional");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedReply, setGeneratedReply] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const [error, setError] = useState("");

  const [isSent, setIsSent] = useState(false);

  useEffect(() => {
    api.get("/users/me").then((res) => {
      const preferred = String(res.data.defaultTone ?? "").toLowerCase();
      if (tones.some((t) => t.id === preferred)) setSelectedTone(preferred);
    }).catch(() => {});
  }, []);

  const handleGenerate = async () => {
    if (!inputEmail.trim()) return;

    setIsGenerating(true);
    setGeneratedReply("");
    setError("");
    setIsSent(false);

    try {
      const response = await api.post("/emails/generate", {
        emailContent: inputEmail,
        tone: selectedTone
      });
      setGeneratedReply(response.data);
    } catch (err) {
      setError((isAxiosError(err) && err.response?.data?.message) || "Couldn't generate a reply right now. Please try again in a moment.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedReply);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch {
      setError("Couldn't copy. Select the text and copy it yourself.");
    }
  };

  const handleSendDraft = () => {
    if (!generatedReply) return;

    navigator.clipboard.writeText(generatedReply).catch(() => {});

    // Hands the reply to the user's own email app; nothing is sent from here
    const mailtoUrl = `mailto:?body=${encodeURIComponent(generatedReply)}`;
    window.location.href = mailtoUrl;

    setIsSent(true);
    setIsCopied(true);
    setTimeout(() => {
      setIsCopied(false);
      setIsSent(false);
    }, 3000);
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-10">
        <h1 className="text-3xl font-bold mb-2">Draft a reply</h1>
        <p className="text-foreground/50">Paste an email, pick a tone, and get a reply you can edit and send.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="space-y-6">
          <div className="bg-surface border border-border p-6 rounded-2xl">
            <div className="flex items-center space-x-2 mb-4 text-primary">
              <MessageSquareQuote className="w-5 h-5" />
              <h2 className="font-bold">Paste Incoming Email</h2>
            </div>
            <textarea
              value={inputEmail}
              onChange={(e) => setInputEmail(e.target.value)}
              aria-label="Incoming email"
              maxLength={10000}
              placeholder="Paste the email you want to respond to here…"
              className="w-full h-64 bg-surface-light border border-border rounded-xl p-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors resize-none font-sans text-sm leading-relaxed"
            />
          </div>

          <div className="bg-surface border border-border p-6 rounded-2xl">
            <h3 className="font-bold mb-4 text-sm text-foreground/40">Select Tone</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {tones.map((tone) => (
                <button
                  key={tone.id}
                  onClick={() => setSelectedTone(tone.id)}
                  aria-pressed={selectedTone === tone.id}
                  className={cn(
                    "flex flex-col items-center justify-center p-3 rounded-xl border transition-colors",
                    selectedTone === tone.id
                      ? "bg-primary/10 border-primary text-primary"
                      : "bg-surface-light border-border text-foreground/60 hover:border-primary/50"
                  )}
                >
                  <tone.icon className="w-5 h-5 mb-1" aria-hidden="true" />
                  <span className="text-xs font-bold">{tone.label}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={!inputEmail.trim() || isGenerating}
            className="w-full bg-primary text-accent-ink py-4 rounded-xl font-bold flex items-center justify-center space-x-3 transition-colors disabled:opacity-50"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>Generating Reply…</span>
              </>
            ) : (
              <>
                <Zap className="w-5 h-5 fill-current" />
                <span>Generate AI Reply</span>
              </>
            )}
          </button>

          {error && (
            <p role="alert" className="text-error text-sm text-center">{error}</p>
          )}
        </div>

        {/* Output Section */}
        <div className="relative">
          <AnimatePresence mode="wait">
            {!generatedReply && !isGenerating ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full border-2 border-dashed border-border rounded-2xl flex flex-col items-center justify-center p-8 text-center"
              >
                <div className="w-16 h-16 rounded-full bg-surface-light flex items-center justify-center mb-6">
                  <Sparkles className="w-8 h-8 text-foreground/20" />
                </div>
                <h3 className="font-bold text-lg mb-2">Ready when you are</h3>
                <p className="text-foreground/40 text-sm max-w-xs">
                  Pick a tone and generate. Your reply appears here, ready to edit.
                </p>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-surface border border-primary/30 h-full rounded-2xl p-6 relative overflow-hidden"
              >
                <div className="flex items-center justify-between mb-6 border-b border-border pb-4">
                  <div className="flex items-center space-x-2 text-primary">
                    <Sparkles className="w-5 h-5" />
                    <span className="font-bold">AI Generated Response</span>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={handleCopy}
                      className="p-2 rounded-lg bg-surface-light hover:bg-border transition-colors text-foreground/60"
                      title="Copy to clipboard"
                      aria-label="Copy to clipboard"
                    >
                      {isCopied ? <Check className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={handleGenerate}
                      className="p-2 rounded-lg bg-surface-light hover:bg-border transition-colors text-foreground/60"
                      title="Regenerate"
                      aria-label="Regenerate"
                      disabled={isGenerating}
                    >
                      <RefreshCw className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex-1 min-h-[300px] flex flex-col">
                  {isGenerating ? (
                    <div className="space-y-4">
                      <div className="h-4 bg-surface-light rounded w-3/4 animate-pulse"></div>
                      <div className="h-4 bg-surface-light rounded w-full animate-pulse"></div>
                      <div className="h-4 bg-surface-light rounded w-5/6 animate-pulse"></div>
                      <div className="h-4 bg-surface-light rounded w-1/2 animate-pulse"></div>
                    </div>
                  ) : (
                    <textarea
                      value={generatedReply}
                      onChange={(e) => setGeneratedReply(e.target.value)}
                      aria-label="Generated reply"
                      className="w-full h-full min-h-[350px] bg-transparent border-none focus:outline-none text-foreground/90 font-sans leading-relaxed resize-none text-sm"
                      placeholder="AI will generate your reply here…"
                    />
                  )}
                </div>

                {!isGenerating && generatedReply && (
                  <div className="absolute bottom-6 right-6 z-50">
                    <button
                      onClick={handleSendDraft}
                      className={cn(
                        "px-6 py-2 rounded-lg text-sm font-bold flex items-center space-x-2 transition-colors cursor-pointer",
                        isSent ? "bg-success text-accent-ink" : "bg-primary text-accent-ink hover:bg-accent-hi"
                      )}
                    >
                      {isSent ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Opened in email app</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Open in email app</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<div>Loading Dashboard…</div>}>
      <DashboardContent />
    </Suspense>
  );
}
