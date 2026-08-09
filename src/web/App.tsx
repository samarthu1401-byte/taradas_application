import { Amplify } from "aws-amplify";
import { fetchAuthSession, getCurrentUser, signOut } from "aws-amplify/auth";
import { Hub } from "aws-amplify/utils";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronRight,
  Coins,
  Copy,
  Crown,
  ExternalLink,
  Fingerprint,
  Gift,
  Gem,
  Home,
  Info,
  LayoutDashboard,
  LogOut,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserRound,
  Wallet,
  XCircle,
} from "lucide-react";
import type { MutableRefObject, ReactNode } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Navigate, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";

import awsConfig from "../../aws-exports";
import { CustomerProvider, useCustomerContext } from "../context/CustomerContext";
import { STRINGS } from "../constants/strings";
import CustomerSchemeService from "../services/customerSchemeService";
import GoldRateService from "../services/goldRateService";
import { authService } from "../services/authService";
import BiometricService from "../services/biometricService";
import PaymentService from "../services/paymentService";
import SchemeService from "../services/schemeService";
import { referralService } from "../services/referralService";
import AppSplashScreen from "./components/AppSplashScreen";
import AuthHeader from "./components/AuthHeader";
import { Button, Card, Input, Page, Pill, SectionTitle } from "./ui";
import { hasWindow, money } from "./theme";

Amplify.configure(awsConfig);

type AuthView = "login" | "reset" | "new-password" | "setup-mpin" | "unlock-mpin" | "app";

type LoginResult = { isSignedIn: boolean; username: string; nextStep: { signInStep: string } };

export default function App() {
  const [bootstrapping, setBootstrapping] = useState(true);
  const [showSplash, setShowSplash] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [authView, setAuthView] = useState<AuthView>("login");
  const [customerId, setCustomerId] = useState("");
  const customSignInInProgress = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 2200);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const restoreSession = async () => {
      try {
        const user = await getCurrentUser();
        const session = await fetchAuthSession();
        if (!session.tokens?.accessToken) throw new Error("Session expired");
        const username = user.username.trim().toUpperCase();
        setCustomerId(username);
        setAuthenticated(true);
        setAuthView((await authService.hasMpinDevice(username)) ? "unlock-mpin" : "setup-mpin");
      } catch {
        await signOut({ global: true }).catch(() => undefined);
        const mpinCustomerId = await authService.getMpinCustomerId();
        if (mpinCustomerId) {
          setCustomerId(mpinCustomerId);
          setAuthenticated(true);
          setAuthView("unlock-mpin");
        } else {
          setAuthenticated(false);
          setAuthView("login");
        }
      } finally {
        setBootstrapping(false);
      }
    };

    void restoreSession();
  }, []);

  useEffect(() => {
    const unsubscribe = Hub.listen("auth", ({ payload }) => {
      if (payload.event !== "signedOut") return;
      if (customSignInInProgress.current) return;
      void authService.getMpinCustomerId().then((mpinCustomerId) => {
        if (mpinCustomerId) {
          setCustomerId(mpinCustomerId);
          setAuthenticated(true);
          setAuthView("unlock-mpin");
        } else {
          setAuthenticated(false);
          setAuthView("login");
          setCustomerId("");
        }
      });
    });

    return unsubscribe;
  }, []);

  if (showSplash) return <AppSplashScreen />;
  if (bootstrapping) {
    return <div className="flex min-h-screen items-center justify-center bg-[#0A0905] text-[#A0A0A0]">Loading app...</div>;
  }

  return (
    <Routes>
      {!authenticated ? (
        <>
          <Route
            path="/login"
            element={
              <LoginPage
                onLogin={(result) => {
                  void handleLoginResult(result, setAuthenticated, setAuthView, setCustomerId);
                }}
                onNavigateForgot={async (enteredCustomerId) => {
                  await authService.startPasswordReset(enteredCustomerId);
                  setCustomerId(enteredCustomerId.trim().toUpperCase());
                  setAuthView("reset");
                }}
              />
            }
          />
          <Route
            path="/reset-password"
            element={
              <PasswordRecoveryPage
                mode="reset"
                customerId={customerId}
                onDone={() => {
                  setAuthenticated(false);
                  setAuthView("login");
                  setCustomerId("");
                }}
                onBack={() => setAuthView("login")}
                onResend={async () => {
                  await authService.startPasswordReset(customerId);
                }}
              />
            }
          />
          <Route
            path="/new-password"
            element={
              <PasswordRecoveryPage
                mode="new-password"
                customerId={customerId}
                onDone={() => {
                  setAuthenticated(true);
                  setAuthView("setup-mpin");
                }}
                onBack={() => setAuthView("login")}
              />
            }
          />
          <Route
            path="/mpin"
            element={
              <MpinPage
                customerId={customerId}
                authView={authView}
                setAuthenticated={setAuthenticated}
                setAuthView={setAuthView}
                customSignInInProgress={customSignInInProgress}
              />
            }
          />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </>
      ) : (
        <Route
          path="*"
          element={
            <CustomerProvider>
              <AuthenticatedApp
                customerId={customerId}
                setAuthenticated={setAuthenticated}
                setAuthView={setAuthView}
                customSignInInProgress={customSignInInProgress}
              />
            </CustomerProvider>
          }
        />
      )}
    </Routes>
  );
}

async function handleLoginResult(
  result: LoginResult,
  setAuthenticated: (value: boolean) => void,
  setAuthView: (value: AuthView) => void,
  setCustomerId: (value: string) => void
) {
  if (result.isSignedIn) {
    setCustomerId(result.username);
    setAuthenticated(true);
    setAuthView((await authService.hasMpinDevice(result.username)) ? "app" : "setup-mpin");
    return;
  }
  if (result.nextStep.signInStep === "CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED") {
    setCustomerId(result.username);
    setAuthView("new-password");
  }
}

function LoginPage({
  onLogin,
  onNavigateForgot,
}: {
  onLogin: (result: LoginResult) => void;
  onNavigateForgot: (customerId: string) => Promise<void>;
}) {
  const navigate = useNavigate();
  const [customerId, setCustomerId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [acceptedLegal, setAcceptedLegal] = useState(false);

  const handleLogin = async () => {
    if (!acceptedLegal) {
      setErrorMessage("Accept the Terms & Conditions and Privacy Policy to continue.");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    try {
      const result: any = await authService.signInUser(customerId, password);
      onLogin(result);
      if (result.isSignedIn) {
        const hasMpin = await authService.hasMpinDevice(result.username);
        navigate(hasMpin ? "/app/home" : "/mpin", { replace: true });
      }
      if (result.nextStep?.signInStep === "CONFIRM_SIGN_IN_WITH_NEW_PASSWORD_REQUIRED") navigate("/new-password", { replace: true });
    } catch (error: any) {
      switch (error?.name) {
        case "UserNotFoundException":
          setErrorMessage("No account found with this customer ID.");
          break;
        case "NotAuthorizedException":
          setErrorMessage("Incorrect customer ID or password.");
          break;
        case "LimitExceededException":
          setErrorMessage("Too many attempts. Please try again later.");
          break;
        case "PasswordResetRequiredException":
          setErrorMessage("Password reset is required. Use Forgot Password.");
          break;
        case "UserNotConfirmedException":
          setErrorMessage("This customer account is not confirmed yet.");
          break;
        default:
          setErrorMessage(error?.message || "Login failed. Please check your credentials.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!customerId.trim()) {
      setErrorMessage("Enter your customer ID first.");
      return;
    }
    setLoading(true);
    try {
      await onNavigateForgot(customerId);
      navigate("/reset-password", { replace: true });
    } catch (cause: any) {
      setErrorMessage(cause?.message || "Unable to start password reset.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0905] px-4 py-6 text-white">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-[520px] items-center">
        <div className="w-full rounded-[28px] border border-[#211C10] bg-[#12100A] p-5 shadow-soft">
          <AuthHeader title={STRINGS.auth.loginTitle} subtitle={STRINGS.auth.loginSub} />
          <div className="mb-5 flex justify-center">
            <div className="rounded-full border border-[#2A2315] bg-[#11100A] px-4 py-2 text-xs font-bold tracking-wide text-[#DBC37E]">
              Secure Sign In
            </div>
          </div>
          <p className="mb-4 text-center text-sm leading-6 text-[#635E54]">
            Sign in using the customer ID provided when your account was created.
          </p>
          <Input label="Customer ID" placeholder="CUS1234ABCD" value={customerId} onChange={setCustomerId} />
          <Input label={STRINGS.auth.passLabel} placeholder={STRINGS.auth.passPlaceholder} value={password} onChange={setPassword} type="password" />
          {errorMessage ? <p className="mb-4 text-center text-sm font-semibold text-[#F87171]">{errorMessage}</p> : null}
          <button onClick={handleForgotPassword} className="mb-4 ml-auto block text-sm font-semibold text-[#DBC37E]">
            {STRINGS.auth.forgotPass}
          </button>
          <label className="mb-5 flex items-start gap-3 text-xs leading-5 text-[#A0A0A0]">
            <button
              type="button"
              onClick={() => setAcceptedLegal((value) => !value)}
              className={[
                "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border",
                acceptedLegal ? "border-[#DBC37E] bg-[#DBC37E]" : "border-[#625B4E] bg-transparent",
              ].join(" ")}
            >
              {acceptedLegal ? <Check size={14} className="text-[#17130A]" /> : null}
            </button>
            <span>
              I agree to the{" "}
              <button onClick={() => window.open("https://taradas-jewellers.vercel.app/terms-and-conditions", "_blank")} className="font-extrabold text-[#DBC37E] underline">
                Terms & Conditions
              </button>{" "}
              and{" "}
              <button onClick={() => window.open("https://taradas-jewellers.vercel.app/privacy-policy", "_blank")} className="font-extrabold text-[#DBC37E] underline">
                Privacy Policy
              </button>
              .
            </span>
          </label>
          <Button onClick={handleLogin} disabled={loading || !acceptedLegal}>
            {loading ? "Signing in..." : STRINGS.auth.loginBtn}
          </Button>
        </div>
      </div>
    </div>
  );
}

function PasswordRecoveryPage({
  mode,
  customerId,
  onDone,
  onBack,
  onResend,
}: {
  mode: "reset" | "new-password";
  customerId: string;
  onDone: () => void;
  onBack: () => void;
  onResend?: () => Promise<void>;
}) {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [resendMessage, setResendMessage] = useState("");

  const validPassword = password.length >= 12 && /[A-Z]/.test(password) && /[a-z]/.test(password) && /\d/.test(password) && /[^A-Za-z0-9]/.test(password);
  const ready = validPassword && password === confirm && (mode === "new-password" || code.trim().length > 0);

  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = window.setTimeout(() => setResendSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendSeconds]);

  const resend = async () => {
    if (!onResend || resendSeconds > 0) return;
    setError("");
    setResendMessage("");
    try {
      await onResend();
      setResendSeconds(30);
      setResendMessage("A new reset code was sent.");
    } catch (cause: any) {
      setError(cause?.message || "Unable to resend the code.");
    }
  };

  const submit = async () => {
    if (!ready) return;
    setLoading(true);
    setError("");
    try {
      if (mode === "new-password") {
        await authService.completeNewPassword(password);
        onDone();
        navigate("/mpin", { replace: true });
      } else {
        await authService.confirmPasswordReset(customerId, code, password);
        onDone();
        navigate("/login", { replace: true });
      }
    } catch (cause: any) {
      setError(cause?.message || "Unable to update password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0905] px-4 py-6 text-white">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-[520px] items-center">
        <div className="w-full rounded-[28px] border border-[#211C10] bg-[#12100A] p-5 shadow-soft">
          <AuthHeader title={mode === "reset" ? "Reset password" : "Create your password"} subtitle={mode === "reset" ? "Enter the reset code sent by Cognito." : "Set a permanent password for your account."} />
          {mode === "reset" ? <Input label="RESET CODE" placeholder="Enter code" value={code} onChange={setCode} /> : null}
          {mode === "reset" && onResend ? (
            <div className="mb-4 text-right">
              <button onClick={() => void resend()} disabled={resendSeconds > 0} className="text-xs font-bold text-[#DBC37E] disabled:text-[#635E54]">
                {resendSeconds > 0 ? `Resend code in ${resendSeconds}s` : "Resend reset code"}
              </button>
              {resendMessage ? <p className="mt-2 text-xs text-[#10B981]">{resendMessage}</p> : null}
            </div>
          ) : null}
          <Input label="NEW PASSWORD" placeholder="12+ characters" value={password} onChange={setPassword} type="password" />
          <Input label="CONFIRM PASSWORD" placeholder="Re-enter password" value={confirm} onChange={setConfirm} type="password" />
          <p className="mb-4 text-sm leading-6 text-[#A0A0A0]">Use 12+ characters with upper- and lowercase letters, a number, and a symbol.</p>
          {error ? <p className="mb-3 text-center text-sm text-[#F87171]">{error}</p> : null}
          <Button onClick={submit} disabled={!ready || loading}>
            {loading ? "Saving..." : "SAVE PASSWORD"}
          </Button>
          <button onClick={onBack} className="mx-auto mt-4 block text-sm font-semibold text-[#DBC37E]">
            Back to sign in
          </button>
        </div>
      </div>
    </div>
  );
}

function MpinPage({
  customerId,
  authView,
  setAuthenticated,
  setAuthView,
  customSignInInProgress,
}: {
  customerId: string;
  authView: AuthView;
  setAuthenticated: (value: boolean) => void;
  setAuthView: (value: AuthView) => void;
  customSignInInProgress: MutableRefObject<boolean>;
}) {
  const navigate = useNavigate();
  const setup = authView === "setup-mpin";
  const [mpin, setMpin] = useState("");
  const [firstMpin, setFirstMpin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [biometricsAvailable, setBiometricsAvailable] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void BiometricService.isEnabled().then(setBiometricsAvailable);
  }, []);

  const submit = async () => {
    if (!/^[0-9]{6}$/.test(mpin)) {
      setError("Enter your 6-digit MPIN.");
      return;
    }
    if (setup && !firstMpin) {
      setFirstMpin(mpin);
      setMpin("");
      setError("");
      return;
    }
    if (setup && mpin !== firstMpin) {
      setFirstMpin("");
      setMpin("");
      setError("MPINs did not match. Create it again.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      if (setup) {
        await authService.setupMpin(customerId, mpin);
        if (await BiometricService.canUse()) {
          window.confirm("Enable biometric unlock? Use Face ID or fingerprint while your secure session is active.");
        }
      } else {
        customSignInInProgress.current = true;
        try {
          await authService.signInWithMpin(mpin);
        } finally {
          customSignInInProgress.current = false;
        }
      }
      setAuthenticated(true);
      setAuthView("app");
      navigate("/app/home", { replace: true });
    } catch (cause: any) {
      setError(cause?.message || "MPIN verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const usePassword = async () => {
    await authService.clearMpinDevice();
    await signOut({ global: true }).catch(() => undefined);
    setAuthenticated(false);
    setAuthView("login");
    navigate("/login", { replace: true });
  };

  const handleBiometric = async () => {
    setLoading(true);
    setError("");
    try {
      customSignInInProgress.current = true;
      await authService.signInWithBiometric();
      setAuthenticated(true);
      setAuthView("app");
      navigate("/app/home", { replace: true });
    } catch (cause: any) {
      setError(cause?.message || "Biometric unlock failed. Use your MPIN instead.");
    } finally {
      customSignInInProgress.current = false;
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0905] px-4 py-6 text-white">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-[520px] items-center">
        <div className="w-full rounded-[28px] border border-[#211C10] bg-[#12100A] p-5 shadow-soft">
          <button onClick={() => navigate("/login")} className="mb-4 text-[#DBC37E]">
            <ArrowLeft size={22} />
          </button>
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-full bg-[rgba(212,175,55,0.12)]">
            <ShieldCheck size={22} className="text-[#DBC37E]" />
          </div>
          <h2 className="text-[24px] font-bold text-white">{setup && firstMpin ? "Confirm MPIN" : setup ? "Create MPIN" : "Welcome back"}</h2>
          <p className="mb-5 mt-2 text-sm leading-6 text-[#A0A0A0]">
            {setup && firstMpin ? "Re-enter the same 6 digits to confirm." : setup ? "Set a 6-digit MPIN for secure access on this device." : `Enter your MPIN to unlock ${customerId}.`}
          </p>
          <div className="mb-5 flex gap-2" onClick={() => inputRef.current?.focus()}>
            {Array.from({ length: 6 }).map((_, index) => {
              const filled = index < mpin.length;
              const active = index === Math.min(mpin.length, 5) && mpin.length < 6;
              return (
                <div key={index} className={`flex h-14 flex-1 items-center justify-center rounded-xl border ${active || filled ? "border-[#DBC37E] bg-[rgba(212,175,55,0.12)]" : "border-[#4A4336] bg-[#17140F]"}`}>
                  <span className="text-[22px] font-extrabold text-[#DBC37E]">{filled ? "●" : ""}</span>
                </div>
              );
            })}
          </div>
          <input
            ref={inputRef}
            value={mpin}
            onChange={(event) => {
              const cleanValue = event.target.value.replace(/\D/g, "").slice(0, 6);
              setMpin(cleanValue);
              setError("");
            }}
            inputMode="numeric"
            maxLength={6}
            autoFocus
            className="absolute h-px w-px opacity-0"
          />
          {error ? <p className="mb-4 text-center text-sm text-[#F87171]">{error}</p> : null}
          <div className="flex gap-3">
            <Button onClick={submit} disabled={loading} className="flex-1">
              {loading ? "Please wait..." : setup && !firstMpin ? "CONTINUE" : setup ? "ENABLE MPIN" : "UNLOCK"}
            </Button>
            {biometricsAvailable && !setup ? (
              <Button onClick={() => void handleBiometric()} secondary className="w-14 shrink-0 px-0">
                <Fingerprint size={20} />
              </Button>
            ) : null}
          </div>
          {!setup ? (
            <button onClick={() => void usePassword()} className="mt-4 block w-full text-center text-sm font-semibold text-[#DBC37E]">
              Forgot MPIN? Reset using password
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function AuthenticatedApp({
  customerId,
  setAuthenticated,
  setAuthView,
  customSignInInProgress,
}: {
  customerId: string;
  setAuthenticated: (value: boolean) => void;
  setAuthView: (value: AuthView) => void;
  customSignInInProgress: React.MutableRefObject<boolean>;
}) {
  const navigate = useNavigate();

  const signOutUser = async () => {
    await authService.clearMpinDevice();
    await signOut({ global: true }).catch(() => undefined);
    setAuthenticated(false);
    setAuthView("login");
    navigate("/login", { replace: true });
  };

  return (
    <CustomerProvider>
      <AppShell customerId={customerId} onSignOut={signOutUser} />
    </CustomerProvider>
  );
}

function AppShell({
  customerId,
  onSignOut,
}: {
  customerId: string;
  onSignOut: () => Promise<void>;
}) {
  return (
    <div className="min-h-screen bg-[#0A0905] text-white pb-24">
      <Routes>
        <Route path="/app/home" element={<HomePage onSignOut={onSignOut} />} />
        <Route path="/app/sip" element={<SipPage />} />
        <Route path="/app/goldrate" element={<GoldRatePage />} />
        <Route path="/app/wallet" element={<WalletPage />} />
        <Route path="/app/profile" element={<ProfilePage onSignOut={onSignOut} />} />
        <Route path="/about" element={<AboutPage onBack={() => window.history.back()} />} />
        <Route path="/referral" element={<ReferralPage onBack={() => window.history.back()} />} />
        <Route path="/profile-edit" element={<ProfileEditPage onBack={() => window.history.back()} />} />
        <Route path="/mpin-settings" element={<MpinSettingsPage onBack={() => window.history.back()} />} />
        <Route path="/transactions" element={<AllTransactionsPage onBack={() => window.history.back()} />} />
        <Route path="/transaction/:id" element={<TransactionDetailPage onBack={() => window.history.back()} />} />
        <Route path="/scheme-info/:schemeId" element={<SchemeInfoPage onBack={() => window.history.back()} />} />
        <Route path="/scheme-enroll/:schemeId" element={<CreateSchemePage onBack={() => window.history.back()} />} />
        <Route path="/scheme-detail/:id" element={<SchemeDetailPage onBack={() => window.history.back()} />} />
        <Route path="/payment/:id" element={<PaymentPage onBack={() => window.history.back()} />} />
        <Route path="/payment-result" element={<PaymentResultPage />} />
        <Route path="*" element={<Navigate to="/app/home" replace />} />
      </Routes>
      <BottomNav />
    </div>
  );
}

function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  if (!location.pathname.startsWith("/app/")) return null;
  const items = [
    { to: "/app/home", label: "Home", icon: Home },
    { to: "/app/sip", label: "SIP", icon: TrendingUp },
    { to: "/app/goldrate", label: "Gold Rate", icon: Coins },
    { to: "/app/wallet", label: "Wallet", icon: Wallet },
    { to: "/app/profile", label: "Profile", icon: UserRound },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-[#1F1A0E] bg-[#090804] px-2 py-2">
      <div className="mx-auto grid w-full max-w-[520px] grid-cols-5 gap-1">
        {items.map(({ to, label, icon: Icon }) => {
          const active = location.pathname === to;
          return (
            <button
              key={to}
              onClick={() => navigate(to)}
              className={`flex flex-col items-center gap-1 rounded-2xl px-2 py-2 text-[10px] font-semibold ${active ? "text-[#E6C66D]" : "text-[#544D3F]"}`}
            >
              <Icon size={18} />
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function HomePage({ onSignOut }: { onSignOut: () => Promise<void> }) {
  const navigate = useNavigate();
  const { customer, loading } = useCustomerContext();
  const user = CustomerSchemeService.getUser();
  const [goldRates, setGoldRates] = useState(GoldRateService.getGoldRates());
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);

  useEffect(() => {
    void (async () => {
      try {
        setGoldRates(await GoldRateService.loadGoldRates());
      } catch {
        setGoldRates([]);
      }
      try {
        setRecentTransactions(await CustomerSchemeService.loadTop10Transactions());
      } catch {
        setRecentTransactions([]);
      }
    })();
  }, []);

  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    return hour < 12 ? "Good Morning" : hour < 17 ? "Good Afternoon" : hour < 21 ? "Good Evening" : "Good Night";
  }, []);

  const today = goldRates[0];
  const schemes = CustomerSchemeService.getCustomerSchemes();

  return (
    <div className="mx-auto min-h-screen w-full max-w-[520px] px-4 py-5 pb-24">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div className="flex-1">
          <p className="text-[13px] font-medium tracking-wide text-[#B8B8B8]">{greeting},</p>
          <h1 className="mt-1 truncate text-[24px] font-bold text-white">{user?.name ?? customer?.name ?? "Guest"}</h1>
          <p className="mt-2 text-[13px] leading-5 text-[#DBC37E]">Saving today, shining tomorrow ✨</p>
        </div>
        <button onClick={() => navigate("/app/profile")} className="flex h-12 w-12 items-center justify-center rounded-full border border-[#DBC37E] bg-[#241F12]">
          <UserRound size={22} className="text-[#DBC37E]" />
        </button>
      </div>

      <div className="mb-4 grid gap-3">
        <Card className="overflow-hidden">
          <div className="absolute right-[-2rem] top-[-2rem] h-44 w-44 rounded-full bg-[rgba(212,175,55,0.08)]" />
          <div className="relative flex items-start justify-between gap-3">
            <div>
              <SectionTitle>TODAY'S GOLD RATE</SectionTitle>
              <div className="flex items-end gap-2">
                <p className="text-4xl font-black text-white">{today ? money(today.gold24K) : "—"}</p>
                <p className="pb-1 text-sm text-[#A0A0A0]">/ gram</p>
              </div>
              <p className="mt-2 text-sm text-[#A0A0A0]">Per gram · 24 Karat Gold</p>
            </div>
            <div className="rounded-2xl border border-[#2A2315] bg-[#11100A] px-3 py-2 text-[11px] font-bold text-[#DBC37E]">LIVE</div>
          </div>
        </Card>
        <Card>
          <SectionTitle>ACTIVE SCHEMES</SectionTitle>
          {schemes.length ? schemes.map((scheme) => (
            <button
              key={scheme._id}
              onClick={() => navigate(`/scheme-detail/${scheme._id}`)}
              className="mb-3 w-full rounded-2xl border border-[#2E2714] bg-[#14120C] p-4 text-left last:mb-0"
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-white">{scheme.scheme_name}</p>
                  <p className="mt-1 text-xs text-[#6A6455]">{scheme.scheme_type} gold wallet</p>
                </div>
                <ChevronRight size={18} className="text-[#DBC37E]" />
              </div>
            </button>
          )) : <p className="text-sm text-[#A0A0A0]">No active schemes yet.</p>}
        </Card>
        <Card>
          <SectionTitle>RECENT TRANSACTIONS</SectionTitle>
          {loading ? <p className="text-sm text-[#A0A0A0]">Loading account data...</p> : recentTransactions.length ? recentTransactions.slice(0, 5).map((tx) => (
            <button key={tx._id} onClick={() => navigate(`/transaction/${tx._id}`, { state: tx })} className="mb-3 flex w-full items-center justify-between rounded-2xl border border-[#2E2714] bg-[#14120C] p-4 text-left last:mb-0">
              <div>
                <p className="font-semibold text-white">{tx.scheme_name || "Scheme transaction"}</p>
                <p className="mt-1 text-xs text-[#6A6455]">{new Date(tx.createdAt).toLocaleDateString("en-IN")}</p>
              </div>
              <div className={`text-sm font-bold ${["SUCCESS", "PAID", "CREDIT", "REFUND"].includes(tx.payment_status) ? "text-[#34D399]" : tx.payment_status === "FAILED" || tx.payment_status === "ABANDONED" ? "text-[#F87171]" : "text-[#DBC37E]"}`}>
                {money(tx.amount)}
              </div>
            </button>
          )) : <p className="text-sm text-[#A0A0A0]">No transactions yet.</p>}
        </Card>
      </div>
    </div>
  );
}

function WalletPage() {
  const navigate = useNavigate();
  const { loading, error, refresh } = useCustomerContext();
  const user = CustomerSchemeService.getUser();
  const schemes = CustomerSchemeService.getActiveSchemes();
  const completedSchemes = CustomerSchemeService.getCompletedSchemes();

  if (loading && !user) {
    return <Page title="My wallet"><p className="text-[#A0A0A0]">Loading wallet...</p></Page>;
  }
  if (!user) {
    return <Page title="My wallet"><Card><p className="text-center text-[#F87171]">{error || "Wallet information is unavailable."}</p><Button onClick={() => void refresh()} className="mt-4">Retry</Button></Card></Page>;
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-[520px] px-4 py-5 pb-24">
      <p className="mb-1 text-[12px] font-extrabold tracking-[0.18em] text-[#DBC37E]">DIGITAL GOLD</p>
      <h1 className="mb-4 text-[28px] font-black">My wallet</h1>
      <Card className="mb-5 relative overflow-hidden">
        <div className="absolute right-[-70px] top-[-55px] h-[240px] w-[240px] rounded-full bg-[rgba(212,175,55,0.08)]" />
        <div className="relative">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[rgba(212,175,55,0.4)] bg-[rgba(212,175,55,0.14)]">
              <UserRound size={26} className="text-[#DBC37E]" />
            </div>
            <div className="flex-1">
              <p className="text-[18px] font-extrabold">{user.name}</p>
              <p className="mt-1 text-xs text-[#A0A0A0]">{user.phoneNumber}</p>
              <p className="mt-1 text-xs font-bold text-[#DBC37E]">{user.customerId}</p>
            </div>
            <button onClick={() => navigate("/app/profile")} className="inline-flex items-center gap-1 rounded-xl bg-[rgba(212,175,55,0.12)] px-3 py-2 text-xs font-extrabold text-[#DBC37E]">
              Details <ChevronRight size={14} />
            </button>
          </div>
          <div className="my-4 h-px bg-[rgba(212,175,55,0.2)]" />
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <p className="text-xs text-[#A0A0A0]">Gold savings</p>
              <p className="mt-2 text-lg font-black text-white">{user.statistics.overall.goldAccumulated.toFixed(4)}g</p>
            </div>
            <div>
              <p className="text-xs text-[#A0A0A0]">Total invested</p>
              <p className="mt-2 text-lg font-black text-white">{money(user.statistics.overall.totalInvested)}</p>
            </div>
            <div>
              <p className="text-xs text-[#A0A0A0]">Gold schemes</p>
              <p className="mt-2 text-lg font-black text-white">{schemes.length}</p>
            </div>
          </div>
        </div>
      </Card>

      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-[19px] font-extrabold">My gold wallets</h2>
        <span className="text-sm font-extrabold text-[#DBC37E]">{schemes.length} active</span>
      </div>
      {schemes.map((scheme) => (
        <button key={scheme._id} onClick={() => navigate(`/scheme-detail/${scheme._id}`)} className="mb-3 w-full rounded-[19px] border border-[#302A20] bg-[#17140F] p-4 text-left">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgba(212,175,55,0.12)]"><Coins size={20} className="text-[#DBC37E]" /></div>
            <div className="flex-1">
              <p className="text-[16px] font-extrabold text-white">{scheme.scheme_name} · {scheme.gold_carat}</p>
              <p className="mt-1 text-xs text-[#A0A0A0]">{scheme.scheme_type} gold wallet</p>
            </div>
            <ChevronRight size={18} className="text-[#DBC37E]" />
          </div>
          <div className="grid grid-cols-3 gap-3 text-sm">
            <div><p className="text-xs text-[#A0A0A0]">Installment</p><p className="mt-1 font-bold text-white">{money(scheme.installment_amount)}</p></div>
            <div><p className="text-xs text-[#A0A0A0]">Started</p><p className="mt-1 text-xs font-semibold text-white">{new Date(scheme.enrolled_date).toLocaleDateString("en-IN")}</p></div>
            <div className="text-right"><p className="text-xs text-[#A0A0A0]">Gold earned</p><p className="mt-1 font-bold text-[#DBC37E]">{(scheme.total_gold_grams || 0).toFixed(4)}g</p></div>
          </div>
        </button>
      ))}

      {completedSchemes.length ? (
        <div className="mt-4">
          <div className="mb-3 flex items-center gap-2"><LayoutDashboard size={18} className="text-[#DBC37E]" /><h3 className="text-[17px] font-extrabold">Completed and redemption history</h3></div>
          {completedSchemes.map((scheme) => (
            <button key={scheme._id} onClick={() => navigate(`/scheme-detail/${scheme._id}`)} className="mb-3 flex w-full items-center justify-between rounded-[17px] border border-[#302A20] bg-[#17140F] p-4 text-left">
              <div><p className="font-bold text-white">{scheme.scheme_name} · {scheme.gold_carat}</p><p className="mt-1 text-xs text-[#A0A0A0]">{scheme.status.replace(/_/g, " ")} · {(scheme.total_gold_grams || 0).toFixed(4)}g</p></div>
              <ChevronRight size={18} className="text-[#DBC37E]" />
            </button>
          ))}
        </div>
      ) : null}
      <div className="mt-4 flex items-center gap-2"><ShieldCheck size={18} className="text-[#34D399]" /><h3 className="text-[16px] font-extrabold">Secure gold account</h3></div>
      <Card className="mt-3"><p className="text-sm leading-6 text-[#A0A0A0]">Gold is allocated after payment confirmation. Aadhaar and PAN details remain protected and cannot be edited from the app.</p></Card>
    </div>
  );
}

function ProfilePage({ onSignOut }: { onSignOut: () => Promise<void> }) {
  const navigate = useNavigate();
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const { customer } = useCustomerContext();

  useEffect(() => {
    void BiometricService.isEnabled().then(setBiometricEnabled);
  }, []);

  const updateBiometric = async (enabled: boolean) => {
    if (!enabled) {
      await authService.disableBiometric();
      setBiometricEnabled(false);
      return;
    }
    await authService.enableBiometric();
    setBiometricEnabled(true);
  };

  const confirmSignOut = async () => {
    if (!window.confirm("Sign out? You can securely unlock again with your MPIN on this device.")) return;
    setSigningOut(true);
    try {
      await onSignOut();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="mx-auto min-h-screen w-full max-w-[520px] px-4 py-5 pb-24">
      <p className="mb-1 text-[12px] font-extrabold tracking-[0.18em] text-[#DBC37E]">MY ACCOUNT</p>
      <h1 className="mb-5 text-[28px] font-black">Profile</h1>
      <Card className="mb-4">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#DBC37E] bg-[rgba(212,175,55,0.12)]">
            <UserRound size={30} className="text-[#DBC37E]" />
          </div>
          <div className="flex-1">
            <p className="text-[21px] font-extrabold">{customer?.name || "Customer"}</p>
            <p className="mt-1 text-sm text-[#8A8474]">{customer?.customerId || "Customer"}</p>
          </div>
          <div className="rounded-full bg-[rgba(16,185,129,0.12)] px-3 py-2 text-[11px] font-extrabold text-[#34D399]">ACTIVE</div>
        </div>
      </Card>
      <Card className="mb-4">
        <ProfileRow icon={<Phone size={18} className="text-[#DBC37E]" />} label="MOBILE NUMBER" value={customer?.phoneNumber || "—"} />
        <ProfileRow icon={<Mail size={18} className="text-[#DBC37E]" />} label="EMAIL ADDRESS" value={customer?.email || "—"} />
        <ProfileRow icon={<ShieldCheck size={18} className="text-[#34D399]" />} label="KYC STATUS" value="Aadhaar and PAN protected" last />
      </Card>
      <ActionRow title="Edit profile" description="Update personal and address details" icon={<UserRound size={18} className="text-[#DBC37E]" />} onClick={() => navigate("/profile-edit")} />
      <ActionRow title="Referral code" description="Invite friends to save in gold" icon={<Gift size={18} className="text-[#DBC37E]" />} onClick={() => navigate("/referral")} />
      <ActionRow title="Change MPIN" description="Create and confirm a new 6-digit MPIN" icon={<Fingerprint size={18} className="text-[#DBC37E]" />} onClick={() => navigate("/mpin-settings")} />
      <Card className="mb-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Fingerprint size={19} className="text-[#DBC37E]" />
          <div>
            <p className="text-[16px] font-extrabold">Biometric unlock</p>
            <p className="mt-1 text-xs text-[#A0A0A0]">Use fingerprint or Face ID to unlock</p>
          </div>
        </div>
        <input type="checkbox" checked={biometricEnabled} onChange={(event) => void updateBiometric(event.target.checked)} />
      </Card>
      <Card className="mb-4 overflow-hidden p-0">
        <MenuLink title="About us" icon={<Info size={18} className="text-[#DBC37E]" />} onClick={() => navigate("/about")} />
        <ExternalLinkRow title="Terms & Conditions" icon={<ExternalLink size={18} className="text-[#DBC37E]" />} url="https://taradas-jewellers.vercel.app/terms-and-conditions" />
        <ExternalLinkRow title="Privacy Policy" icon={<ShieldCheck size={18} className="text-[#DBC37E]" />} url="https://taradas-jewellers.vercel.app/privacy-policy" last />
      </Card>
      <Button onClick={() => void confirmSignOut()} disabled={signingOut} className="mt-2 border border-[rgba(239,68,68,0.4)] bg-[rgba(239,68,68,0.06)] text-[#F87171] shadow-none">
        {signingOut ? "Signing out..." : "SIGN OUT"}
      </Button>
    </div>
  );
}

function ProfileRow({ icon, label, value, last = false }: { icon: React.ReactNode; label: string; value: string; last?: boolean }) {
  return (
    <div className={`flex items-center gap-3 py-4 ${last ? "" : "border-b border-[#2B261D]"}`}>
      {icon}
      <div>
        <p className="mb-1 text-[11px] text-[#A0A0A0]">{label}</p>
        <p className="font-semibold">{value}</p>
      </div>
    </div>
  );
}

function ActionRow({ title, description, icon, onClick }: { title: string; description: string; icon: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className="mb-3 flex w-full items-center justify-between rounded-[18px] border border-[#3B3222] bg-[#211D15] p-4 text-left">
      <div className="flex items-center gap-3">
        {icon}
        <div>
          <p className="text-[16px] font-extrabold text-white">{title}</p>
          <p className="mt-1 text-xs text-[#A0A0A0]">{description}</p>
        </div>
      </div>
      <ChevronRight size={18} className="text-[#DBC37E]" />
    </button>
  );
}

function MenuLink({ title, icon, onClick }: { title: string; icon: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex w-full items-center gap-3 border-b border-[#302A20] px-4 py-4 text-left last:border-b-0">
      {icon}
      <span className="flex-1 text-[15px] font-bold text-white">{title}</span>
      <ChevronRight size={17} className="text-[#A0A0A0]" />
    </button>
  );
}

function ExternalLinkRow({ title, icon, url, last = false }: { title: string; icon: React.ReactNode; url: string; last?: boolean }) {
  return (
    <button onClick={() => window.open(url, "_blank")} className={`flex w-full items-center gap-3 px-4 py-4 text-left ${last ? "" : "border-b border-[#302A20]"}`}>
      {icon}
      <span className="flex-1 text-[15px] font-bold text-white">{title}</span>
      <ExternalLink size={17} className="text-[#A0A0A0]" />
    </button>
  );
}

function SipPage() {
  const [schemes, setSchemes] = useState(CustomerSchemeService.getCustomerSchemes());
  const navigate = useNavigate();

  useEffect(() => {
    void (async () => {
      try {
        await SchemeService.loadSchemes();
        await CustomerSchemeService.loadCustomerSchemes();
        setSchemes(CustomerSchemeService.getCustomerSchemes());
      } catch {
        setSchemes([]);
      }
    })();
  }, []);

  const activeScheme = schemes[0];
  const availablePlans = SchemeService.getSchemes();

  return (
    <div className="mx-auto min-h-screen w-full max-w-[520px] px-4 py-5 pb-24">
      <p className="text-[13px] font-medium tracking-[0.16em] text-[#A0A0A0]">INVESTMENT</p>
      <h1 className="mt-2 text-[28px] font-black">Gold Savings SIP</h1>
      <p className="mt-2 text-sm leading-6 text-[#A0A0A0]">Save on your schedule and accumulate gold with every confirmed installment</p>

      <Card className="mt-4">
        <SectionTitle>YOUR ACTIVE PLAN</SectionTitle>
        {activeScheme ? (
          <button onClick={() => navigate(`/scheme-detail/${activeScheme._id}`)} className="w-full rounded-2xl border border-[#2E2714] bg-[#14120C] p-4 text-left">
            <div className="flex items-center justify-between"><div><p className="font-bold text-white">{activeScheme.scheme_name}</p><p className="mt-1 text-xs text-[#A0A0A0]">{activeScheme.scheme_type} SIP</p></div><ChevronRight size={18} className="text-[#DBC37E]" /></div>
            <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
              <div><p className="text-xs text-[#A0A0A0]">Invested</p><p className="mt-1 font-bold text-white">{money(activeScheme.total_paid_amount || 0)}</p></div>
              <div><p className="text-xs text-[#A0A0A0]">Gold Earned</p><p className="mt-1 font-bold text-[#DBC37E]">{(activeScheme.total_gold_grams || 0).toFixed(3)}g</p></div>
              <div><p className="text-xs text-[#A0A0A0]">Installment</p><p className="mt-1 font-bold text-white">{money(activeScheme.installment_amount)}</p></div>
            </div>
          </button>
        ) : <p className="text-sm text-[#A0A0A0]">No active SIP plan yet.</p>}
      </Card>

      <Card className="mt-4">
        <SectionTitle>EXPLORE PLANS</SectionTitle>
        {availablePlans.map((scheme) => (
          <button key={scheme._id} onClick={() => navigate(`/scheme-info/${scheme._id}`)} className="mb-3 w-full rounded-2xl border border-[#2E2714] bg-[#14120C] p-4 text-left last:mb-0">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-bold text-white">{scheme.scheme_name}</p>
                <p className="mt-1 text-xs text-[#A0A0A0]">{scheme.duration_months} months · {scheme.scheme_type}</p>
              </div>
              <ChevronRight size={18} className="text-[#DBC37E]" />
            </div>
            <p className="mt-3 text-sm font-semibold text-[#DBC37E]">{money(scheme.installment_amount)} per installment</p>
          </button>
        ))}
      </Card>
    </div>
  );
}

function GoldRatePage() {
  const [rates, setRates] = useState(GoldRateService.getGoldRates());
  const [weight, setWeight] = useState("");
  const [purity, setPurity] = useState<"24K" | "22K" | "18K">("22K");

  useEffect(() => {
    void (async () => {
      try {
        setRates(await GoldRateService.loadGoldRates());
      } catch {
        setRates([]);
      }
    })();
  }, []);

  if (!rates.length) {
    return (
      <Page title="Gold Rate">
        <Card>
          <p className="text-sm text-[#A0A0A0]">Gold rates are temporarily unavailable.</p>
        </Card>
      </Page>
    );
  }

  const today = rates[0];
  const previous = rates[1] || today;
  const rate = purity === "24K" ? today.gold24K : purity === "18K" ? today.gold18K : today.gold22K;
  const difference = today.gold24K - previous.gold24K;
  const percentage = previous.gold24K ? (difference / previous.gold24K) * 100 : 0;
  const value = weight ? parseFloat(weight) * rate : 0;

  return (
    <div className="mx-auto min-h-screen w-full max-w-[520px] px-4 py-5 pb-24">
      <Card className="mb-4">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-[#34D399]" />
            <p className="text-[11px] font-extrabold tracking-[0.14em] text-[#34D399]">TODAY'S GOLD RATE</p>
          </div>
          <p className="text-xs text-[#A0A0A0]">{new Date(today.date).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</p>
        </div>
        <div className="flex items-end gap-2">
          <p className="text-4xl font-black text-white">{money(today.gold24K)}</p>
          <p className="pb-1 text-sm text-[#A0A0A0]">/ gram</p>
        </div>
        <p className="mt-2 text-sm text-[#A0A0A0]">Per gram · 24 Karat Gold</p>
        <div className="mt-4 flex items-center gap-2 text-sm font-bold text-[#34D399]">
          <TrendingUp size={15} />
          <span>{difference >= 0 ? "+" : "−"}{money(Math.abs(difference))} ({Math.abs(percentage).toFixed(2)}%)</span>
          <span className="font-normal text-[#A0A0A0]">vs previous rate</span>
        </div>
      </Card>
      <Card className="mb-4">
        <div className="mb-3 flex items-center gap-2"><Info size={16} className="text-[#DBC37E]" /><h2 className="text-[18px] font-bold">Jewellery Value Calculator</h2></div>
        <Input label="Weight (grams)" placeholder="Weight" value={weight} onChange={setWeight} />
        <div className="mb-3 flex gap-2">
          {(["24K", "22K", "18K"] as const).map((item) => <Pill key={item} active={purity === item} onClick={() => setPurity(item)}>{item}</Pill>)}
        </div>
        <p className="text-center text-sm text-[#A0A0A0]">Current Rate: {money(rate)} / gram</p>
        <Card className="mt-4 text-center">
          <p className="text-3xl font-black text-[#F3E5AB]">{money(Math.round(value))}</p>
          <p className="mt-2 text-xs text-[#A0A0A0]">Estimated Gold Value</p>
        </Card>
      </Card>
    </div>
  );
}

function MpinSettingsPage({ onBack }: { onBack: () => void }) {
  const { customer } = useCustomerContext();
  const navigate = useNavigate();
  const [mpin, setMpin] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async () => {
    if (!/^[0-9]{6}$/.test(mpin) || mpin !== confirm) {
      setError("Enter the same 6-digit MPIN twice.");
      return;
    }
    setLoading(true);
    try {
      await authService.updateMpin(customer?.customerId || "", mpin);
      window.alert("MPIN updated successfully.");
      navigate("/app/profile");
    } catch (cause: any) {
      setError(cause?.message || "Unable to update MPIN.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page title="Change MPIN" subtitle="Create and confirm a new 6-digit MPIN" onBack={onBack}>
      <Card>
        <Input label="NEW MPIN" placeholder="6 digits" value={mpin} onChange={(value) => setMpin(value.replace(/\D/g, "").slice(0, 6))} type="password" />
        <Input label="CONFIRM MPIN" placeholder="Re-enter MPIN" value={confirm} onChange={(value) => setConfirm(value.replace(/\D/g, "").slice(0, 6))} type="password" />
        {error ? <p className="mb-3 text-sm text-[#F87171]">{error}</p> : null}
        <Button onClick={() => void submit()} disabled={loading}>{loading ? "Saving..." : "ENABLE MPIN"}</Button>
      </Card>
    </Page>
  );
}

function AboutPage({ onBack }: { onBack: () => void }) {
  const highlights = [
    { value: "60+", label: "Years" },
    { value: "50K+", label: "Happy Families" },
    { value: "1000+", label: "Designs" },
    { value: "100%", label: "Hallmarked" },
  ];
  return (
    <Page title="About us" onBack={onBack}>
      <Card className="mb-4">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgba(212,175,55,0.14)]"><Gem size={26} className="text-[#DBC37E]" /></div>
        <p className="text-[12px] font-extrabold tracking-[0.16em] text-[#DBC37E]">SINCE 1965</p>
        <h2 className="mt-2 text-[27px] font-black leading-tight">Our Legacy of Trust</h2>
        <p className="mt-4 text-sm leading-6 text-[#A0A0A0]">Founded in 1965, Taradas Jewellers has been Davangere's most trusted name in gold and diamond jewellery for over 60 years. Our commitment to purity, craftsmanship, and fair pricing has made us the preferred jeweller for generations of families.</p>
      </Card>
      <div className="mb-4 grid grid-cols-2 gap-3">
        {highlights.map((item) => (
          <Card key={item.label}>
            <p className="text-2xl font-black text-[#DBC37E]">{item.value}</p>
            <p className="mt-2 text-xs text-[#A0A0A0]">{item.label}</p>
          </Card>
        ))}
      </div>
      <Card>
        <div className="mb-3 flex items-center gap-2"><ShieldCheck size={18} className="text-[#34D399]" /><p className="text-[17px] font-extrabold">Purity you can verify</p></div>
        <p className="text-sm leading-6 text-[#A0A0A0]">Every piece of jewellery at Taradas is BIS hallmarked with HUID verification, ensuring you get exactly the purity you pay for. We believe in complete transparency - from gold rate to making charges.</p>
        <div className="mt-4 border-t border-[#302A20] pt-4 text-xs font-extrabold tracking-[0.14em] text-[#DBC37E]">CRAFTSMANSHIP · PURITY · FAIR PRICING</div>
      </Card>
    </Page>
  );
}

function ReferralPage({ onBack }: { onBack: () => void }) {
  const [status, setStatus] = useState<any>(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    void load();
  }, []);

  async function load() {
    setLoading(true);
    setError("");
    try {
      setStatus(await referralService.getStatus());
    } catch (cause: any) {
      setError(cause?.errors?.[0]?.message || cause?.message || "Unable to load referral details.");
    } finally {
      setLoading(false);
    }
  }

  const apply = async () => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return setError("Enter the referral code shared by your friend.");
    if (normalized === status?.referral_code?.toUpperCase()) return setError("You cannot apply your own referral code.");
    setApplying(true);
    try {
      await referralService.apply(normalized);
      setCode("");
      await load();
    } catch (cause: any) {
      setError(cause?.errors?.[0]?.message || cause?.message || "Check the referral code and try again.");
    } finally {
      setApplying(false);
    }
  };

  const appliedReferral = status?.referral_history?.find((entry: any) => entry.referred_user_id === status.user_id);
  const ownReferrals = status?.referral_history?.filter((entry: any) => entry.referrer_user_id === status.user_id) || [];

  return (
    <Page title="Refer & earn" onBack={onBack}>
      <Card className="mb-4">
        <div className="mb-4 flex h-13 w-13 items-center justify-center rounded-2xl bg-[rgba(212,175,55,0.14)]"><Gift size={26} className="text-[#DBC37E]" /></div>
        <h2 className="text-[24px] font-black leading-tight">Invite friends to save in gold</h2>
        <p className="mt-3 text-sm leading-6 text-[#A0A0A0]">Share your unique code and track eligible referral rewards from your account.</p>
      </Card>
      {loading && !status ? <p className="py-10 text-center text-[#DBC37E]">Loading...</p> : error ? <Card className="mb-4"><p className="text-sm text-[#F87171]">{error}</p></Card> : (
        <>
          <Card className="mb-4">
            <SectionTitle>YOUR REFERRAL CODE</SectionTitle>
            <div className="flex items-center gap-3">
              <p className="flex-1 text-[24px] font-black tracking-[0.15em] text-[#DBC37E]">{status?.referral_code || "Unavailable"}</p>
              <button
                onClick={async () => {
                  if (hasWindow()) {
                    await navigator.clipboard.writeText(status?.referral_code || "");
                    setCopied(true);
                    setTimeout(() => setCopied(false), 1800);
                  }
                }}
                disabled={!status?.referral_code}
                className="inline-flex items-center gap-2 rounded-xl bg-[rgba(212,175,55,0.12)] px-3 py-2 text-xs font-extrabold text-[#DBC37E]"
              >
                {copied ? <Check size={16} className="text-[#34D399]" /> : <Copy size={16} />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-[#302A20] pt-4">
              <p className="text-sm text-[#A0A0A0]">Reward points</p>
              <p className="font-black text-white">{status?.wallet_points || 0}</p>
            </div>
          </Card>
          <Button onClick={() => status?.referral_code ? window.open(`https://wa.me/?text=${encodeURIComponent(`Start saving in gold with Taradas. Use my referral code ${status.referral_code}.`)}`, "_blank") : undefined} className="mb-5">
            <Gift size={18} />
            SHARE REFERRAL CODE
          </Button>
          <Card className="mb-5">
            <h3 className="text-[17px] font-extrabold text-white">Referral used by you</h3>
            {appliedReferral ? (
              <>
                <p className="mt-3 font-bold text-[#34D399]">{appliedReferral.referral_code}</p>
                <p className="mt-2 text-xs text-[#A0A0A0]">Status: {appliedReferral.status}</p>
              </>
            ) : (
              <>
                <p className="mt-3 text-sm leading-6 text-[#A0A0A0]">If someone referred you, enter their code once. It cannot be changed later.</p>
                <Input label="Referral code" placeholder="Enter referral code" value={code} onChange={(value) => setCode(value.toUpperCase().replace(/\s/g, ""))} />
                <Button onClick={() => void apply()} disabled={applying} className="mt-2">
                  {applying ? "Applying..." : "APPLY CODE"}
                </Button>
              </>
            )}
          </Card>
          <div className="mb-3 flex items-center gap-2"><UsersIcon /><h3 className="text-[17px] font-extrabold">Your referrals ({ownReferrals.length})</h3></div>
          {ownReferrals.length ? ownReferrals.map((entry: any, index: number) => (
            <Card key={`${entry.referred_user_id}-${index}`} className="mb-3 flex items-center justify-between">
              <div>
                <p className="font-bold text-white">Referral {index + 1}</p>
                <p className="mt-1 text-xs text-[#A0A0A0]">{entry.status}</p>
              </div>
              <p className="font-black text-[#DBC37E]">{entry.points_awarded || 0} pts</p>
            </Card>
          )) : <p className="text-sm text-[#A0A0A0]">No referral activity yet.</p>}
        </>
      )}
    </Page>
  );
}

function UsersIcon() {
  return <ShieldCheck size={18} className="text-[#DBC37E]" />;
}

function ProfileEditPage({ onBack }: { onBack: () => void }) {
  const { customer, refresh } = useCustomerContext();
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({ name: "", address: "", city: "", pincode: "" });

  useEffect(() => {
    if (customer) {
      setProfile({
        name: customer.name || "",
        address: customer.address || "",
        city: customer.city || "",
        pincode: customer.pincode || "",
      });
    }
  }, [customer]);

  const save = async () => {
    if (!profile.name.trim() || !profile.address.trim() || !profile.city.trim() || !/^\d{6}$/.test(profile.pincode)) {
      window.alert("Name, address, city, and a 6-digit pincode are required.");
      return;
    }
    setSaving(true);
    try {
      const { generateClient } = await import("aws-amplify/api");
      const { updateMyCustomer } = await import("../graphql/mutations");
      await generateClient().graphql({ query: updateMyCustomer, variables: { input: { name: profile.name.trim(), address: profile.address.trim(), city: profile.city.trim(), pincode: profile.pincode } }, authMode: "userPool" });
      await refresh();
      window.alert("Your details were saved successfully.");
      onBack();
    } catch (cause: any) {
      window.alert(cause?.errors?.[0]?.message || cause?.message || "Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Page title="Edit profile" subtitle="Keep your account information current" onBack={onBack}>
      <Card className="mb-4">
        <SectionTitle>PERSONAL DETAILS</SectionTitle>
        <Input label="FULL NAME" placeholder="Full name" value={profile.name} onChange={(value) => setProfile((current) => ({ ...current, name: value }))} />
        <Input label="ADDRESS" placeholder="Address" value={profile.address} onChange={(value) => setProfile((current) => ({ ...current, address: value }))} />
        <div className="grid grid-cols-3 gap-3">
          <Input label="CITY" placeholder="City" value={profile.city} onChange={(value) => setProfile((current) => ({ ...current, city: value }))} className="col-span-2" />
          <Input label="PINCODE" placeholder="6-digit PIN" value={profile.pincode} onChange={(value) => setProfile((current) => ({ ...current, pincode: value.replace(/\D/g, "").slice(0, 6) }))} />
        </div>
      </Card>
      <Card className="mb-5">
        <SectionTitle>VERIFIED DETAILS</SectionTitle>
        <p className="text-sm text-[#A0A0A0]">Email: {customer?.email}</p>
        <p className="mt-2 text-sm text-[#A0A0A0]">Mobile: {customer?.phoneNumber}</p>
        <p className="mt-3 text-sm leading-6 text-[#A0A0A0]">Email, mobile number, Aadhaar, and PAN are protected. Contact the administrator for verified identity updates.</p>
      </Card>
      <Button onClick={() => void save()} disabled={saving}>{saving ? "Saving..." : "SAVE CHANGES"}</Button>
    </Page>
  );
}

function AllTransactionsPage({ onBack }: { onBack: () => void }) {
  const navigate = useNavigate();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  useEffect(() => {
    void load();
  }, []);

  async function load() {
    setLoading(true);
    setError("");
    try {
      setTransactions(await CustomerSchemeService.loadAllTransactions());
    } catch {
      setError("Unable to load transaction history.");
    } finally {
      setLoading(false);
    }
  }

  const visible = statusFilter === "ALL" ? transactions : transactions.filter((item) => item.payment_status === statusFilter);

  if (loading) return <Page title="All Transactions" onBack={onBack}><p className="text-[#A0A0A0]">Loading...</p></Page>;
  if (error) return <Page title="All Transactions" onBack={onBack}><Card><p className="text-[#F87171]">{error}</p><Button onClick={() => void load()} className="mt-4">Retry</Button></Card></Page>;

  return (
    <Page title={STRINGS.home.allTransactionsTitle} onBack={onBack}>
      <div className="mb-4 flex gap-2 overflow-x-auto pb-2">
        {["ALL", "SUCCESS", "FAILED", "PENDING", "ABANDONED"].map((status) => <Pill key={status} active={statusFilter === status} onClick={() => setStatusFilter(status)}>{status}</Pill>)}
      </div>
      {visible.length === 0 ? (
        <Card>
          <div className="py-6 text-center">
            <Wallet size={48} className="mx-auto text-[#DBC37E]" />
            <p className="mt-4 text-lg font-bold">No transactions yet</p>
            <p className="mt-2 text-sm text-[#A0A0A0]">Your transaction history will appear here once you start.</p>
          </div>
        </Card>
      ) : (
        visible.map((tx) => (
          <button key={tx._id} onClick={() => navigate(`/transaction/${tx._id}`, { state: tx })} className="mb-3 flex w-full items-center justify-between rounded-2xl border border-[#302A20] bg-[#17140F] p-4 text-left">
            <div>
              <p className="font-semibold text-white">{tx.scheme_name || "Scheme Transaction"}</p>
              <p className="mt-1 text-xs text-[#6A6455]">{new Date(tx.createdAt).toLocaleDateString("en-IN")}</p>
            </div>
            <div>
              <p className={`text-sm font-bold ${["SUCCESS", "PAID", "CREDIT", "REFUND"].includes(tx.payment_status) ? "text-[#34D399]" : "text-[#F87171]"}`}>{money(tx.amount)}</p>
              <p className="mt-1 text-xs font-bold text-[#E6C66D]">{tx.payment_status}</p>
            </div>
          </button>
        ))
      )}
    </Page>
  );
}

function TransactionDetailPage({ onBack }: { onBack: () => void }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const tx = (location.state as any) || {};
  const isSuccess = tx.payment_status === "SUCCESS";
  const isFailed = tx.payment_status === "FAILED" || tx.payment_status === "ABANDONED";
  const statusColor = isSuccess ? "#34D399" : isFailed ? "#F87171" : "#E6C66D";

  return (
    <Page title="Transaction Receipt" onBack={onBack}>
      <Card className="mb-4 text-center">
        <div className={`mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full border ${isSuccess ? "border-[rgba(16,185,129,0.3)] bg-[rgba(16,185,129,0.1)]" : isFailed ? "border-[rgba(248,113,113,0.3)] bg-[rgba(248,113,113,0.1)]" : "border-[rgba(212,175,55,0.3)] bg-[rgba(212,175,55,0.1)]"}`}>
          {isSuccess ? <CheckCircle2 size={44} className="text-[#34D399]" /> : isFailed ? <XCircle size={44} className="text-[#F87171]" /> : <RefreshCw size={44} className="text-[#E6C66D]" />}
        </div>
        <p className="text-4xl font-black text-white">{money(Number(tx.amount || 0))}</p>
        <p className="mt-2 text-sm font-bold" style={{ color: statusColor }}>{tx.payment_status}</p>
      </Card>
      <Card>
        <SectionTitle>TRANSACTION DETAILS</SectionTitle>
        <DetailRow label="Scheme" value={tx.scheme_name || "—"} />
        <DetailRow label="Transaction ID" value={id || tx._id || "—"} />
        <DetailRow label="Razorpay Order ID" value={tx.razorpay_order_id || "—"} />
        <DetailRow label="Date & Time" value={tx.createdAt ? new Date(tx.createdAt).toLocaleString("en-IN") : "—"} />
        <DetailRow label="Installments Covered" value={String(tx.installments_covered || "—")} last />
      </Card>
      <Button onClick={() => navigate("/app/home")} className="mt-4">Back to Home</Button>
    </Page>
  );
}

function DetailRow({ label, value, last = false }: { label: string; value: string; last?: boolean }) {
  return <div className={`flex justify-between gap-4 py-4 ${last ? "" : "border-b border-[#2E2714]"}`}><p className="text-sm text-[#A0A0A0]">{label}</p><p className="text-right text-sm font-semibold text-white">{value}</p></div>;
}

function SchemeDetailPage({ onBack }: { onBack: () => void }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customer, refresh } = useCustomerContext();
  const [redeeming, setRedeeming] = useState(false);
  const customerScheme = CustomerSchemeService.getCustomerSchemes().find((x) => x._id === id);
  const scheme = customerScheme ? SchemeService.getSchemes().find((x) => x._id === customerScheme.scheme_id) : null;

  useEffect(() => {
    if (!scheme) {
      void SchemeService.loadSchemes();
      void CustomerSchemeService.loadCustomerSchemes();
    }
  }, [scheme]);

  if (!customerScheme || !scheme) {
    return <Page title="Scheme breakdown" onBack={onBack}><Card><p className="text-sm text-[#A0A0A0]">Scheme unavailable.</p></Card></Page>;
  }

  const totalInvestment = customerScheme.total_installments * customerScheme.installment_amount;
  const pendingAmount = Math.max(totalInvestment - (customerScheme.total_paid_amount ?? 0), 0);
  const pendingInstallments = Math.ceil(pendingAmount / customerScheme.installment_amount);
  const nextDueDate = new Date(customerScheme.enrolled_date);
  const paidCount = customerScheme.installments_paid ?? 0;
  if (customerScheme.scheme_type === "DAILY") nextDueDate.setDate(nextDueDate.getDate() + paidCount);
  if (customerScheme.scheme_type === "WEEKLY") nextDueDate.setDate(nextDueDate.getDate() + paidCount * 7);
  if (customerScheme.scheme_type === "MONTHLY") nextDueDate.setMonth(nextDueDate.getMonth() + paidCount);
  nextDueDate.setHours(0, 0, 0, 0);
  const isPaymentWindowOpen = pendingInstallments > 0 && nextDueDate.getTime() <= new Date(new Date().setHours(0, 0, 0, 0)).getTime();

  const requestRedemption = async () => {
    if (!window.confirm(`Submit ${(customerScheme.total_gold_grams || 0).toFixed(4)}g for administrator approval?`)) return;
    setRedeeming(true);
    try {
      await CustomerSchemeService.redeemCustomerScheme(customerScheme._id);
      await refresh();
      window.alert("Your redemption is now awaiting administrator approval.");
    } catch (cause: any) {
      window.alert(cause?.errors?.[0]?.message || cause?.message || "Please try again.");
    } finally {
      setRedeeming(false);
    }
  };

  return (
    <Page title="Scheme Breakdown" onBack={onBack}>
      <Card className="mb-4 text-center">
        <p className="text-[11px] font-bold tracking-[0.14em] text-[#A0A0A0]">{scheme.scheme_name.toUpperCase()}</p>
        <p className="mt-2 text-4xl font-black text-[#F3E5AB]">{money(customerScheme.total_paid_amount ?? 0)}</p>
        <p className="mt-2 text-sm text-[#A0A0A0]">Total Accumulated Balance</p>
      </Card>
      <div className="mb-4 grid grid-cols-2 gap-3">
        <Card><p className="text-xs font-bold tracking-wide text-[#A0A0A0]">PENDING DURATIONS</p><p className="mt-2 text-lg font-black text-[#E6C66D]">{pendingInstallments} installments</p></Card>
        <Card><p className="text-xs font-bold tracking-wide text-[#A0A0A0]">NEXT INSTALMENT</p><p className="mt-2 text-lg font-black text-white">{money(customerScheme.installment_amount)}</p></Card>
      </div>
      <Card className="mb-4">
        <SectionTitle>SCHEME ACCOUNT DETAILS</SectionTitle>
        <DetailRow label="Account Holder" value={customer?.name || "Customer"} />
        <DetailRow label="Scheme ID" value={customerScheme._id} />
        <DetailRow label="Gold Accumulated" value={`${(customerScheme.total_gold_grams ?? 0).toFixed(5)} Grams`} />
        <DetailRow label="Start Date" value={new Date(customerScheme.enrolled_date).toLocaleDateString("en-IN")} />
        <DetailRow label="Maturity Date" value={new Date(customerScheme.maturity_date).toLocaleDateString("en-IN")} last />
      </Card>
      {customerScheme.status === "MATURED" ? (
        <Button onClick={() => void requestRedemption()} disabled={redeeming}>{redeeming ? "Submitting..." : "REQUEST GOLD REDEMPTION"}</Button>
      ) : customerScheme.status === "REDEMPTION_PENDING" ? (
        <Card><p className="text-sm text-[#DBC37E]">Redemption request pending administrator approval.</p></Card>
      ) : customerScheme.status === "REDEEMED" ? (
        <Card><p className="text-sm text-[#34D399]">Gold redemption approved and completed.</p></Card>
      ) : isPaymentWindowOpen ? (
        <Button onClick={() => navigate(`/payment/${customerScheme._id}`)}>PAY NEXT INSTALLMENT</Button>
      ) : (
        <Card><p className="text-sm text-[#DBC37E]">Next installment due on {nextDueDate.toLocaleDateString("en-IN")}</p></Card>
      )}
      <Card className="mt-4"><p className="text-sm text-[#A0A0A0]">Payment history and scheme statements will appear here after you start using the web app.</p></Card>
    </Page>
  );
}

function SchemeInfoPage({ onBack }: { onBack: () => void }) {
  const { schemeId } = useParams();
  const navigate = useNavigate();
  const scheme = SchemeService.getSchemes().find((x) => x._id === schemeId) || null;
  if (!scheme) return <Page title="Scheme Information" onBack={onBack}><Card><p className="text-sm text-[#A0A0A0]">Scheme data unavailable.</p></Card></Page>;
  return (
    <Page title="Scheme Information" onBack={onBack}>
      <Card className="mb-4">
        <SectionTitle>ABOUT THIS PLAN</SectionTitle>
        <p className="text-sm leading-7 text-[#A0A0A0]">{scheme.description}</p>
      </Card>
      <Card className="mb-4">
        <SectionTitle>HOW IT WORKS (EXAMPLE)</SectionTitle>
        <DetailRow label="You invest monthly" value={`${money(scheme.installment_amount)} / ${scheme.scheme_type.toLowerCase()}`} />
        <DetailRow label="Total you pay" value={money(scheme.installment_amount * scheme.total_installments)} />
        <DetailRow label="Number of installments" value={String(scheme.total_installments)} last />
      </Card>
      <Card className="mb-4">
        <SectionTitle>KEY BENEFITS</SectionTitle>
        <ul className="space-y-3 text-sm leading-6 text-[#A0A0A0]">
          {(scheme.key_features || []).map((feature) => <li key={feature}>• {feature}</li>)}
        </ul>
      </Card>
      <Button onClick={() => navigate(`/scheme-enroll/${scheme._id}`)}>ENROLL NOW</Button>
    </Page>
  );
}

function CreateSchemePage({ onBack }: { onBack: () => void }) {
  const { schemeId } = useParams();
  const navigate = useNavigate();
  const [showConfirm, setShowConfirm] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [goldType, setGoldType] = useState<string | null>(null);
  const scheme = SchemeService.getSchemes().find((x) => x._id === schemeId) || null;
  if (!scheme) return <Page title="Enroll Scheme" onBack={onBack}><Card><p className="text-sm text-[#A0A0A0]">Scheme unavailable.</p></Card></Page>;

  const handleEnroll = async () => {
    if (!goldType) return window.alert("Choose 18K, 22K, or 24K before continuing.");
    setLoading(true);
    try {
      await CustomerSchemeService.enrollScheme(scheme._id, goldType, scheme.installment_amount);
      await CustomerSchemeService.loadCustomerSchemes();
      await CustomerSchemeService.loadUser();
      navigate("/app/wallet", { replace: true });
    } catch {
      window.alert("Unable to enroll in the scheme. Please try again.");
    } finally {
      setLoading(false);
      setShowConfirm(false);
    }
  };

  return (
    <Page title="Enroll Scheme" onBack={onBack}>
      <Card className="mb-4"><p className="text-xs text-[#A0A0A0]">Scheme Name</p><p className="mt-1 text-lg font-bold text-white">{scheme.scheme_name}</p><div className="mt-4 grid grid-cols-2 gap-3"><div><p className="text-xs text-[#A0A0A0]">Tenure</p><p className="mt-1 font-semibold text-white">{scheme.duration_months} Months</p></div><div><p className="text-xs text-[#A0A0A0]">Scheme Type</p><p className="mt-1 font-semibold text-white">{scheme.scheme_type}</p></div></div></Card>
      <Card className="mb-4"><p className="text-xs text-[#A0A0A0]">Description</p><p className="mt-1 text-sm leading-7 text-white">{scheme.description}</p></Card>
      <Card className="mb-4"><p className="text-xs text-[#A0A0A0]">{scheme.scheme_type} Installment</p><p className="mt-1 font-bold text-white">{money(scheme.installment_amount)}</p><p className="mt-4 text-xs text-[#A0A0A0]">Total Installments</p><p className="mt-1 font-bold text-white">{scheme.total_installments}</p></Card>
      <SectionTitle>Select Gold Type</SectionTitle>
      <div className="mb-6 flex gap-2">
        {["24K", "22K", "18K"].map((type) => <Pill key={type} active={goldType === type} onClick={() => setGoldType(type)}>{type}</Pill>)}
      </div>
      <Button onClick={() => setShowConfirm(true)} disabled={loading || !goldType}>START SCHEME</Button>
      {showConfirm ? (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 px-4">
          <Card className="w-full max-w-md">
            <h3 className="text-[22px] font-bold text-[#DBC37E]">Confirm Enrollment</h3>
            <div className="mt-5 space-y-3 text-sm">
              <DetailRow label="Scheme" value={scheme.scheme_name} />
              <DetailRow label="Gold Type" value={goldType || ""} />
              <DetailRow label={`${scheme.scheme_type} Installment`} value={money(scheme.installment_amount)} />
              <DetailRow label="Tenure" value={`${scheme.duration_months} Months`} />
            </div>
            <p className="mt-4 text-sm text-[#A0A0A0]">Gold quantity will be allocated based on the prevailing gold rate on the date each installment is successfully paid.</p>
            <label className="mt-4 flex gap-3 text-sm text-[#A0A0A0]">
              <input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} />
              I agree to the Terms & Conditions and consent to enroll in this scheme.
            </label>
            <div className="mt-5 flex gap-3">
              <Button secondary onClick={() => setShowConfirm(false)} className="flex-1">Cancel</Button>
              <Button onClick={() => void handleEnroll()} disabled={!accepted || loading} className="flex-1">{loading ? "Enrolling..." : "Confirm"}</Button>
            </div>
          </Card>
        </div>
      ) : null}
    </Page>
  );
}

function PaymentPage({ onBack }: { onBack: () => void }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customer } = useCustomerContext();
  const [loading, setLoading] = useState(false);
  const customerScheme = CustomerSchemeService.getCustomerSchemes().find((scheme) => scheme._id === id);

  if (!customerScheme) {
    return <Page title="Pay Installment" onBack={onBack}><Card><p className="text-sm text-[#A0A0A0]">Scheme not found.</p></Card></Page>;
  }

  const baseAmount = customerScheme.installment_amount;
  const totalAmount = baseAmount;
  const nextDueDate = new Date(customerScheme.enrolled_date);
  const paidCount = customerScheme.installments_paid ?? 0;
  if (customerScheme.scheme_type === "DAILY") nextDueDate.setDate(nextDueDate.getDate() + paidCount);
  if (customerScheme.scheme_type === "WEEKLY") nextDueDate.setDate(nextDueDate.getDate() + paidCount * 7);
  if (customerScheme.scheme_type === "MONTHLY") nextDueDate.setMonth(nextDueDate.getMonth() + paidCount);
  nextDueDate.setHours(0, 0, 0, 0);
  const dueNow = nextDueDate.getTime() <= new Date(new Date().setHours(0, 0, 0, 0)).getTime();

  const handlePay = async () => {
    try {
      setLoading(true);
      if (!dueNow) {
        window.alert(`The next installment is due on ${nextDueDate.toLocaleDateString("en-IN")}.`);
        return;
      }
      const order = await CustomerSchemeService.createGoldPayment(customerScheme._id, totalAmount);
      const paymentResult = await PaymentService.openPayment(order, customer || {});
      if (!paymentResult.success) {
        navigate(`/payment-result?status=${paymentResult.cancelled ? "cancelled" : "failed"}&customerSchemeId=${customerScheme._id}&orderId=${order.orderId}&message=${encodeURIComponent(paymentResult.cancelled ? "You closed checkout. No amount was charged." : paymentResult.error?.description || paymentResult.error?.message || "Payment could not be completed.")}`);
        return;
      }
      navigate(`/payment-result?status=processing&customerSchemeId=${customerScheme._id}&orderId=${order.orderId}&paymentId=${paymentResult.payment.razorpay_payment_id}`);
    } catch {
      window.alert("Unable to initiate payment.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Page title="Pay Installment" onBack={onBack}>
      <Card className="mb-4">
        <p className="text-sm text-[#A0A0A0]">Scheme Name</p>
        <p className="mt-1 text-lg font-bold text-white">{customerScheme.scheme_name}</p>
        <div className="mt-4 grid gap-3">
          <div><p className="text-xs text-[#A0A0A0]">{customerScheme.scheme_type} INSTALLMENT</p><p className="mt-1 text-lg font-bold text-white">{money(baseAmount)}</p></div>
          <div><p className="text-xs text-[#A0A0A0]">NEXT DUE DATE</p><p className="mt-1 text-lg font-bold text-white">{nextDueDate.toLocaleDateString("en-IN")}</p></div>
        </div>
      </Card>
      <Card className="mb-4 text-center">
        <p className="text-sm text-[#A0A0A0]">Total Payable</p>
        <p className="mt-2 text-3xl font-black text-[#F3E5AB]">{money(totalAmount)}</p>
      </Card>
      <Button onClick={() => void handlePay()} disabled={loading || !dueNow}>{loading ? "Processing..." : `PAY ${money(totalAmount)}`}</Button>
    </Page>
  );
}

function PaymentResultPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refresh } = useCustomerContext();
  const status = (searchParams.get("status") || "failed") as "processing" | "success" | "failed" | "cancelled";
  const customerSchemeId = searchParams.get("customerSchemeId") || "";
  const orderId = searchParams.get("orderId") || "";
  const messageParam = searchParams.get("message") || "";
  const paymentId = searchParams.get("paymentId") || "";
  const [currentStatus, setCurrentStatus] = useState(status);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (currentStatus !== "processing" || !customerSchemeId || !orderId) return;
    let stopped = false;
    let timer: number | undefined;
    let attempts = 0;
    const checkSettlement = async () => {
      try {
        const transactions = await CustomerSchemeService.loadSchemeTransactions(customerSchemeId);
        const transaction = transactions.find((item: any) => item.razorpay_order_id === orderId);
        if (transaction?.payment_status === "SUCCESS") {
          await refresh();
          if (!stopped) setCurrentStatus("success");
          return;
        }
        if (transaction?.payment_status === "FAILED") {
          if (!stopped) setCurrentStatus("failed");
          return;
        }
      } catch {}
      attempts += 1;
      if (!stopped && attempts < 15) timer = window.setTimeout(checkSettlement, 2000) as any;
      else if (!stopped) setTimedOut(true);
    };
    void checkSettlement();
    return () => {
      stopped = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [currentStatus, customerSchemeId, orderId, refresh]);

  const successful = currentStatus === "success";
  const processing = currentStatus === "processing";
  const title = successful ? "Payment successful" : processing ? timedOut ? "Confirmation delayed" : "Confirming payment" : currentStatus === "cancelled" ? "Payment cancelled" : "Payment failed";
  const message = successful ? "Your installment and gold allocation are confirmed in your scheme wallet." : processing ? timedOut ? "Razorpay received the payment, but confirmation is taking longer than expected. It will update automatically after the webhook completes." : "Please wait while we verify the payment and credit gold to your scheme." : decodeURIComponent(messageParam || "No amount was credited to your gold savings.");

  return (
    <Page title="Payment Result" onBack={() => navigate(-1)}>
      <Card className="text-center">
        <div className={`mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full border ${successful ? "border-[rgba(16,185,129,0.3)] bg-[rgba(16,185,129,0.1)]" : processing ? "border-[rgba(212,175,55,0.3)] bg-[rgba(212,175,55,0.1)]" : "border-[rgba(248,113,113,0.3)] bg-[rgba(248,113,113,0.1)]"}`}>
          {successful ? <CheckCircle2 size={44} className="text-[#34D399]" /> : processing ? <RefreshCw size={44} className="text-[#E6C66D]" /> : <XCircle size={44} className="text-[#F87171]" />}
        </div>
        <p className="text-[10px] font-extrabold tracking-[0.22em] text-[#DBC37E]">PAYMENT STATUS</p>
        <h2 className="mt-3 text-[26px] font-black">{title}</h2>
        <p className="mt-3 text-sm leading-6 text-[#A0A0A0]">{message}</p>
        {paymentId ? <Card className="mt-5"><p className="text-[9px] font-extrabold tracking-[0.18em] text-[#8A8474]">PAYMENT REFERENCE</p><p className="mt-2 text-xs font-bold text-[#F3E5AB]">{paymentId}</p></Card> : null}
      </Card>
      <div className="mt-4 grid gap-3">
        {(successful || (processing && timedOut)) ? <Button onClick={() => navigate(customerSchemeId ? `/scheme-detail/${customerSchemeId}` : "/app/home")}>{successful ? "VIEW UPDATED SCHEME" : "VIEW SCHEME STATUS"}</Button> : !processing ? <Button onClick={() => navigate(-1)} secondary>TRY AGAIN</Button> : null}
        <Button secondary onClick={() => navigate("/app/home")}>BACK TO HOME</Button>
      </div>
    </Page>
  );
}
