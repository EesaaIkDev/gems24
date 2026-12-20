import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import EmeraldCutIcon from "@/components/auth/EmeraldCutIcon";
import { Mail, Lock, Loader2, Eye, EyeOff } from "@/components/icons/IconMap";
import IconSwap from "@/components/common/IconSwap";
import useErrorHaptic from "@/hooks/useErrorHaptic";
import AuthLayout from "@/components/AuthLayout";
import { LOCK_MINUTES, clearFailures, lockedMinutes, recordFailure } from "@/lib/loginLockout";
import { safeReturnTo } from "@/lib/authReturnTo";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  useErrorHaptic(error);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const locked = lockedMinutes(email);
    if (locked) {
      setError(
        `Too many failed attempts. For your security this account is locked for ${locked} more minute${locked === 1 ? "" : "s"}. You can reset your password instead.`
      );
      return;
    }
    setLoading(true);
    try {
      await base44.auth.loginViaEmailPassword(email, password);
      clearFailures(email);
      window.location.href = safeReturnTo();
    } catch (err) {
      const { locked: justLocked, attemptsLeft } = recordFailure(email);
      const message = err.message || "Invalid email or password";
      setError(
        justLocked
          ? `Too many failed attempts. This account is locked for ${LOCK_MINUTES} minutes. You can reset your password instead.`
          : attemptsLeft != null
          ? `${message} — ${attemptsLeft} attempt${attemptsLeft === 1 ? "" : "s"} left before a temporary lockout.`
          : message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      icon={EmeraldCutIcon}
      title="Welcome back"
      subtitle="Log in to your account"
      footer={
        <>
          Don't have an account?{" "}
          <Link to="/onboarding" className="text-primary font-medium hover:underline">
            Create one
          </Link>
        </>
      }
    >
      {error && (
        <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 h-12"
              required
            />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link to="/forgot-password" className="text-xs text-primary hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" aria-hidden="true" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 pr-10 h-12"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              <IconSwap show={showPassword} on={<EyeOff className="w-4 h-4" />} off={<Eye className="w-4 h-4" />} />
            </button>
          </div>
        </div>
        <Button type="submit" className="w-full h-12 font-medium" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Logging in...
            </>
          ) : (
            "Log in"
          )}
        </Button>
      </form>
    </AuthLayout>
  );
}