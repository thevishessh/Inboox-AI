"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { isAxiosError } from "axios";
import { Mail, Lock, User, ArrowRight } from "lucide-react";

export default function SignupPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await api.post("/auth/register", formData);
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data));
      router.push("/dashboard");
    } catch (err) {
      setError((isAxiosError(err) && err.response?.data?.message) || "Registration failed. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background">

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-xl bg-surface border border-border p-8 rounded-3xl shadow-2xl relative z-10"
      >
        <div className="text-center mb-10">
          <Link href="/" className="text-3xl font-bold text-ink mb-4 inline-block">
            Inboox AI
          </Link>
          <h2 className="text-2xl font-bold">Create Your Account</h2>
          <p className="text-foreground/50 mt-2">Start drafting replies in the tone you choose.</p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-error/10 border border-error/20 text-error rounded-xl text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="signup-first-name" className="block text-sm font-medium mb-2 text-foreground/70">First Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/30" />
                <input id="signup-first-name"
                  type="text"
                  name="firstName"
                  autoComplete="given-name"
                  maxLength={60}
                  value={formData.firstName}
                  onChange={handleChange}
                  className="w-full bg-surface-light border border-border rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                  required
                />
              </div>
            </div>
            <div>
              <label htmlFor="signup-last-name" className="block text-sm font-medium mb-2 text-foreground/70">Last Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/30" />
                <input id="signup-last-name"
                  type="text"
                  name="lastName"
                  autoComplete="family-name"
                  maxLength={60}
                  value={formData.lastName}
                  onChange={handleChange}
                  className="w-full bg-surface-light border border-border rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                  required
                />
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="signup-email-address" className="block text-sm font-medium mb-2 text-foreground/70">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/30" />
              <input id="signup-email-address"
                type="email"
                name="email"
                autoComplete="email"
                maxLength={254}
                value={formData.email}
                onChange={handleChange}
                className="w-full bg-surface-light border border-border rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                required
              />
            </div>
          </div>

          <div>
            <label htmlFor="signup-password" className="block text-sm font-medium mb-2 text-foreground/70">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-foreground/30" />
              <input id="signup-password"
                type="password"
                name="password"
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                aria-describedby="signup-password-hint"
                value={formData.password}
                onChange={handleChange}
                className="w-full bg-surface-light border border-border rounded-xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-colors"
                required
              />
            </div>
            <p id="signup-password-hint" className="text-xs text-foreground/50 mt-2">At least 8 characters</p>
          </div>

          <div className="space-y-3">
            <label className="flex items-start gap-2 text-sm text-foreground/60 cursor-pointer">
              <input type="checkbox" required className="mt-0.5 w-4 h-4 accent-primary shrink-0" />
              <span>
                I agree to the <Link href="/terms" target="_blank" className="text-primary hover:underline">Terms of Service</Link> and <Link href="/privacy" target="_blank" className="text-primary hover:underline">Privacy Policy</Link>
              </span>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary text-accent-ink py-4 rounded-xl font-bold hover:opacity-90 transition-colors flex items-center justify-center space-x-2 group disabled:opacity-50"
          >
            <span>{loading ? "Creating Account…" : "Create Account"}</span>
            {!loading && <ArrowRight className="w-5 h-5 transition-transform" />}
          </button>
        </form>

        <p className="mt-8 text-center text-foreground/60 text-sm">
          Already have an account?{" "}
          <Link href="/login" className="text-primary font-bold hover:underline">Log in</Link>
        </p>
      </motion.div>
    </div>
  );
}
