"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { 
  User as UserIcon, 
  Bell, 
  Shield, 
  Zap, 
  CreditCard,
  Eye,
  EyeOff,
  Save,
  CheckCircle2,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import { isAxiosError } from "axios";

const tabs = [
  { id: "profile", label: "Profile", icon: UserIcon },
  { id: "preferences", label: "AI Preferences", icon: Zap },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Shield },
  { id: "billing", label: "Billing", icon: CreditCard },
];

type UserData = {
  firstName: string;
  lastName: string;
  email: string;
  bio: string;
  role: string;
  company: string;
  avatarUrl: string;
  defaultTone: string;
  responseLength: string;
  notifications: Record<string, boolean>;
  currentPlan?: string;
  usedCredits?: number;
  totalCredits?: number;
};

const toneOptions = ["Professional", "Friendly", "Urgent", "Concise"];
const lengthOptions = ["Super Short", "Short", "Medium", "Long", "Detailed"];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // User State
  const [saveError, setSaveError] = useState("");
  const successTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwStatus, setPwStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const [pwSaving, setPwSaving] = useState(false);

  const [userData, setUserData] = useState<UserData>({
    firstName: "",
    lastName: "",
    email: "",
    bio: "",
    role: "",
    company: "",
    avatarUrl: "",
    defaultTone: "Professional",
    responseLength: "Medium",
    notifications: {
      weeklyUsage: true,
      writingTips: false,
      activity: true,
      announcements: true
    }
  });

  useEffect(() => {
    api.get("/users/me")
      .then((response) => {
        // Backend sends null for fields never filled in (inputs need ""), and stores the toggles as `settings`
        const present = Object.fromEntries(
          Object.entries(response.data).filter(([, v]) => v !== null)
        );
        setUserData((prev) => ({
          ...prev,
          ...present,
          notifications: response.data.settings ?? prev.notifications,
        }));
      })
      .catch((error) => console.error("Failed to fetch user data:", error))
      .finally(() => setIsLoading(false));
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    setSaveError("");
    try {
      if (activeTab === "profile") {
        await api.put("/users/profile", userData);
      } else {
        await api.put("/users/settings", { ...userData, settings: userData.notifications });
      }
      setShowSuccess(true);
      // restart the timer so an earlier save cannot hide this one's message
      clearTimeout(successTimer.current);
      successTimer.current = setTimeout(() => setShowSuccess(false), 3000);
    } catch (err) {
      setSaveError((isAxiosError(err) && err.response?.data?.message) || "Couldn't save your changes. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pw.next !== pw.confirm) {
      setPwStatus({ ok: false, text: "The new passwords don't match." });
      return;
    }
    setPwSaving(true);
    setPwStatus(null);
    try {
      await api.post("/users/me/password", { currentPassword: pw.current, newPassword: pw.next });
      setPw({ current: "", next: "", confirm: "" });
      setPwStatus({ ok: true, text: "Password changed." });
    } catch (err) {
      setPwStatus({ ok: false, text: (isAxiosError(err) && err.response?.data?.message) || "Couldn't change your password. Please try again." });
    } finally {
      setPwSaving(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setUserData({ ...userData, [name]: value });
  };

  const handleNotificationToggle = (key: string) => {
    setUserData({
      ...userData,
      notifications: {
        ...userData.notifications,
        [key]: !userData.notifications[key]
      }
    });
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file && file.size > 2 * 1024 * 1024) {
      setSaveError("That image is over 2 MB. Choose a smaller one.");
      return;
    }
    if (file) {
      setSaveError("");
      const reader = new FileReader();
      reader.onloadend = () => {
        setUserData({ ...userData, avatarUrl: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  if (isLoading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-foreground/50 font-medium">Loading your settings…</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <input 
        type="file" 
        id="avatar-upload" 
        className="hidden" 
        accept="image/png,image/jpeg,image/gif"
        onChange={handleAvatarChange} 
      />
      <div className="mb-10">
        <h1 className="text-3xl font-bold mb-2">Settings</h1>
        <p className="text-foreground/50">Manage your account settings and AI preferences.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar Tabs */}
        <div className="w-full md:w-64 space-y-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              aria-pressed={activeTab === tab.id}
              className={cn(
                "w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-colors",
                activeTab === tab.id
                  ? "bg-primary/10 text-primary border border-primary/20"
                  : "text-foreground/50 hover:bg-surface-light hover:text-foreground"
              )}
            >
              <tab.icon className="w-5 h-5" aria-hidden="true" />
              <span className="font-medium">{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 bg-surface border border-border rounded-2xl p-8 shadow-sm">
          {activeTab === "profile" && (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="flex items-center space-x-6 pb-6 border-b border-border">
                <div className="w-24 h-24 rounded-full bg-primary text-accent-ink p-1">
                  <div className="w-full h-full rounded-full bg-surface-light flex items-center justify-center border-4 border-surface overflow-hidden text-2xl font-bold text-primary">
                    {userData.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element -- a user-uploaded data URL; next/image has nothing to optimise
                      <img src={userData.avatarUrl} alt="Your avatar" className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex">
                        <span>{userData.firstName?.[0]}</span>
                        <span>{userData.lastName?.[0]}</span>
                        {(!userData.firstName && !userData.lastName) && <UserIcon className="w-10 h-10" />}
                      </div>
                    )}
                  </div>
                </div>
                <div>
                  <label 
                    htmlFor="avatar-upload"
                    className="bg-primary text-accent-ink px-4 py-2 rounded-lg text-sm font-bold hover:bg-primary/90 transition-colors cursor-pointer inline-block"
                  >
                    Change Avatar
                  </label>
                  <p className="text-xs text-foreground/40 mt-2">JPG, GIF or PNG. Max size 2MB</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="settings-firstName" className="text-sm font-bold text-foreground/60">First Name</label>
                  <input
                    id="settings-firstName"
                    type="text"
                    name="firstName"
                    maxLength={60}
                    value={userData.firstName}
                    onChange={handleInputChange}
                    className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="settings-lastName" className="text-sm font-bold text-foreground/60">Last Name</label>
                  <input
                    id="settings-lastName"
                    type="text"
                    name="lastName"
                    maxLength={60}
                    value={userData.lastName}
                    onChange={handleInputChange}
                    className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="settings-role" className="text-sm font-bold text-foreground/60">Professional Role</label>
                  <input
                    id="settings-role"
                    type="text"
                    name="role"
                    maxLength={80}
                    value={userData.role}
                    onChange={handleInputChange}
                    placeholder="e.g. Product Manager"
                    className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label htmlFor="settings-company" className="text-sm font-bold text-foreground/60">Company</label>
                  <input
                    id="settings-company"
                    type="text"
                    name="company"
                    maxLength={80}
                    value={userData.company}
                    onChange={handleInputChange}
                    placeholder="e.g. Inboox AI"
                    className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="settings-email" className="text-sm font-bold text-foreground/60">Email</label>
                <input
                  id="settings-email"
                  type="email"
                  value={userData.email}
                  readOnly
                  className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 text-foreground/60 cursor-not-allowed"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="settings-bio" className="text-sm font-bold text-foreground/60">Bio</label>
                <textarea
                  id="settings-bio"
                  maxLength={1000}
                  rows={4}
                  name="bio"
                  value={userData.bio}
                  onChange={handleInputChange}
                  placeholder="Tell us a bit about yourself…"
                  className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors resize-none"
                />
              </div>
            </motion.div>
          )}

          {activeTab === "preferences" && (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <h3 className="text-lg font-bold">AI Generation Preferences</h3>
              <div className="space-y-4">
                {[
                  { 
                    id: "defaultTone", 
                    label: "Default Tone", 
                    value: userData.defaultTone, 
                    hint: "The tone the dashboard starts on.",
                    options: toneOptions 
                  },
                  { 
                    id: "responseLength", 
                    label: "Response Length", 
                    value: userData.responseLength, 
                    hint: "How long generated replies should be.",
                    options: lengthOptions 
                  },
                ].map((item) => (
                  <div key={item.id} className="p-4 rounded-xl border border-border bg-surface-light flex items-center justify-between">
                    <div>
                      <label htmlFor={"settings-" + item.id} className="font-bold">{item.label}</label>
                      <div className="text-xs text-foreground/50">{item.hint}</div>
                    </div>
                    <select 
                      id={"settings-" + item.id}
                      name={item.id}
                      value={item.value}
                      onChange={handleInputChange}
                      className="bg-surface border border-border rounded-lg px-3 py-1.5 text-sm outline-none"
                    >
                      {item.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                    </select>
                  </div>
                ))}
              </div>

              <div className="p-6 rounded-xl bg-primary/5 border border-primary/20 flex items-start space-x-4">
                <div className="p-2 rounded-lg bg-primary/10 text-primary">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-primary">Used on every new draft</h4>
                  <p className="text-sm text-foreground/60 mt-1">
                    You can still pick a different tone on the dashboard for any single reply.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === "notifications" && (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <h3 className="text-lg font-bold">Email Notifications</h3>
              <div className="space-y-4">
                {[
                  { id: "weeklyUsage", label: "Weekly Usage Report", description: "Get a summary of your AI activity." },
                  { id: "writingTips", label: "AI Writing Tips", description: "Tips to improve your email prompts." },
                  { id: "activity", label: "Account Activity", description: "Security alerts and account updates." },
                  { id: "announcements", label: "New Feature Announcements", description: "Be the first to know about updates." },
                ].map((item) => (
                  <div key={item.id} className="p-4 rounded-xl border border-border bg-surface-light flex items-center justify-between">
                    <div>
                      <div className="font-bold">{item.label}</div>
                      <div className="text-xs text-foreground/40">{item.description}</div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={!!userData.notifications?.[item.id]}
                      aria-label={item.label}
                      onClick={() => handleNotificationToggle(item.id)}
                      className={cn(
                        "w-12 h-6 rounded-full relative transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                        userData.notifications?.[item.id] ? "bg-primary" : "bg-foreground/20"
                      )}
                    >
                      <span className={cn(
                        "absolute top-1 left-1 w-4 h-4 rounded-full bg-ink transition-transform motion-reduce:transition-none",
                        userData.notifications?.[item.id] ? "translate-x-6 bg-accent-ink" : "translate-x-0"
                      )} />
                    </button>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === "security" && (
            <motion.form
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
              onSubmit={handleChangePassword}
            >
              <h3 className="text-lg font-bold">Change password</h3>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="current-password" className="text-sm font-bold text-foreground/60">Current Password</label>
                  <div className="relative">
                    <input
                      id="current-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={pw.current}
                      onChange={(e) => setPw({ ...pw, current: e.target.value })}
                      className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors pr-12"
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-foreground/40 hover:text-foreground transition-colors"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="new-password" className="text-sm font-bold text-foreground/60">New Password</label>
                    <input
                      id="new-password"
                      type="password"
                      autoComplete="new-password"
                      required
                      minLength={8}
                      maxLength={128}
                      value={pw.next}
                      onChange={(e) => setPw({ ...pw, next: e.target.value })}
                      className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="confirm-password" className="text-sm font-bold text-foreground/60">Confirm New Password</label>
                    <input
                      id="confirm-password"
                      type="password"
                      autoComplete="new-password"
                      required
                      minLength={8}
                      maxLength={128}
                      value={pw.confirm}
                      onChange={(e) => setPw({ ...pw, confirm: e.target.value })}
                      className="w-full bg-surface-light border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                    />
                  </div>
                </div>
                <p className="text-xs text-foreground/50">At least 8 characters.</p>
              </div>

              <div className="flex items-center justify-between gap-4">
                <p role="status" className={cn("text-sm font-bold", pwStatus?.ok ? "text-success" : "text-error")}>
                  {pwStatus?.text}
                </p>
                <button
                  type="submit"
                  disabled={pwSaving}
                  className="bg-primary text-accent-ink px-8 py-3 rounded-xl font-bold transition-colors disabled:opacity-50 shrink-0"
                >
                  {pwSaving ? "Changing…" : "Change password"}
                </button>
              </div>
            </motion.form>
          )}

          {activeTab === "billing" && (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div className="bg-surface-light border border-border p-6 rounded-2xl">
                <span className="text-xs font-bold text-primary">Current plan</span>
                <h3 className="text-2xl font-bold">{userData.currentPlan}</h3>
                <div className="flex items-center gap-3 mt-6">
                  <div className="flex-1 h-2 bg-surface rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary"
                      style={{ width: `${Math.min(100, ((userData.usedCredits ?? 0) / (userData.totalCredits || 1)) * 100)}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold whitespace-nowrap">
                    {userData.usedCredits ?? 0} / {userData.totalCredits ?? 0} replies this month
                  </span>
                </div>
                <p className="text-xs text-foreground/50 mt-2">Your allowance resets on the 1st of each month.</p>
              </div>

              <p className="text-sm text-foreground/60">
                Paid plans are coming soon. Until then, every account gets {userData.totalCredits ?? 0} replies a month at no cost.
              </p>
            </motion.div>
          )}

          {activeTab !== "security" && activeTab !== "billing" && (
          <div className="mt-10 pt-6 border-t border-border flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {saveError && <p role="alert" className="text-error text-sm font-bold">{saveError}</p>}
              {showSuccess && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  role="status"
                  className="flex items-center space-x-2 text-success text-sm font-bold"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Changes saved successfully!</span>
                </motion.div>
              )}
            </div>
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="bg-primary text-accent-ink px-8 py-3 rounded-xl font-bold transition-colors disabled:opacity-50 flex items-center space-x-2"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving…</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
          )}
        </div>
      </div>
    </div>
  );
}
