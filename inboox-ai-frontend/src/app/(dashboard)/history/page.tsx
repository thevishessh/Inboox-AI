"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { History as HistoryIcon, Search, Calendar, Tag, Loader2, ChevronDown, Copy, Check } from "lucide-react";
import api from "@/lib/api";

interface EmailDraft {
  id: string;
  subject?: string;
  originalEmail?: string;
  content: string;
  tone: string;
  createdAt: string;
}

export default function HistoryPage() {
  const [history, setHistory] = useState<EmailDraft[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copy = async (item: EmailDraft) => {
    try {
      await navigator.clipboard.writeText(item.content);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // clipboard blocked: the text is on screen to select by hand
    }
  };

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get("/emails/history");
        setHistory(response.data);
      } catch (err) {
        setError("Couldn't load your history. Refresh the page to try again.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, []);

  const q = searchTerm.toLowerCase();
  const filteredHistory = history.filter((item) =>
    [item.originalEmail, item.content, item.tone].some((f) => f?.toLowerCase().includes(q))
  );
  // the first substantial line, so titles are not all "Hi <name>,"
  const titleOf = (item: EmailDraft) =>
    item.originalEmail?.split("\n").map((l) => l.trim()).find((l) => l.length > 20)?.slice(0, 80) || item.subject || "Generated reply";

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-10 space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold mb-2">History</h1>
          <p className="text-foreground/50">Your past AI-generated email drafts.</p>
        </div>
        <div className="relative w-full md:w-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/30" />
          <input 
            type="text" 
            placeholder="Search history…"
            aria-label="Search history"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="bg-surface-light border border-border rounded-xl py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 w-full md:w-64"
          />
        </div>
      </div>


      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
          <p className="text-foreground/40">Loading your history…</p>
        </div>
      ) : error ? (
        <div className="bg-error/10 border border-error/20 p-8 rounded-2xl text-center">
          <p className="text-error">{error}</p>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="border-2 border-dashed border-border p-20 rounded-2xl text-center">
          <HistoryIcon className="w-12 h-12 text-foreground/10 mx-auto mb-4" />
          <h3 className="font-bold text-lg mb-2">{history.length ? "No matching drafts" : "No drafts yet"}</h3>
          <p className="text-foreground/40">{history.length ? "Try a different search." : "Replies you generate on the dashboard are saved here."}</p>
        </div>
      ) : (
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
          {filteredHistory.map((item) => {
            const open = openId === item.id;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="min-w-0 bg-surface border border-border rounded-2xl hover:border-primary/30 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => setOpenId(open ? null : item.id)}
                  aria-expanded={open}
                  className="w-full text-left p-6 flex items-center justify-between gap-4 rounded-2xl"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-4 mb-2">
                      <h3 className="font-bold text-lg truncate">{titleOf(item)}</h3>
                      <div className="flex items-center space-x-2">
                        <span className="flex items-center text-xs text-foreground/50 space-x-1">
                          <Calendar className="w-3 h-3" aria-hidden="true" />
                          <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                        </span>
                        <span className="bg-surface-light px-2 py-0.5 rounded text-xs font-bold text-primary flex items-center space-x-1 capitalize">
                          <Tag className="w-3 h-3" aria-hidden="true" />
                          <span>{item.tone}</span>
                        </span>
                      </div>
                    </div>
                    {!open && <p className="text-foreground/50 text-sm line-clamp-2 sm:line-clamp-1">{item.content}</p>}
                  </div>
                  <ChevronDown className={"w-5 h-5 text-foreground/40 shrink-0 transition-transform " + (open ? "rotate-180" : "")} aria-hidden="true" />
                </button>
                {open && (
                  <div className="px-6 pb-6 space-y-4">
                    {item.originalEmail && (
                      <div>
                        <div className="text-xs font-bold text-foreground/50 mb-1">Original email</div>
                        <p className="text-sm text-foreground/60 whitespace-pre-wrap bg-surface-light rounded-xl p-4">{item.originalEmail}</p>
                      </div>
                    )}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <div className="text-xs font-bold text-foreground/50">Reply</div>
                        <button
                          type="button"
                          onClick={() => copy(item)}
                          className="flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                        >
                          {copiedId === item.id ? <Check className="w-3 h-3" aria-hidden="true" /> : <Copy className="w-3 h-3" aria-hidden="true" />}
                          <span>{copiedId === item.id ? "Copied" : "Copy"}</span>
                        </button>
                      </div>
                      <p className="text-sm whitespace-pre-wrap bg-surface-light rounded-xl p-4">{item.content}</p>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
