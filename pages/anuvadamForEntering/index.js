import Head from "next/head";
import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { motion } from "framer-motion";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { BsArrowRight } from "react-icons/bs";
import { fadeIn } from "../../variants";
import Circles from "../../components/Circles";
import { authService, extractApiError } from "../../services";

const Login = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    let active = true;
    const checkSession = async () => {
      try {
        const session = await authService.getSession();
        if (active && session?.authenticated) {
          router.replace("/adminKottaram");
          return;
        }
      } catch {
        // Not logged in
      } finally {
        if (active) setCheckingSession(false);
      }
    };
    checkSession();
    return () => {
      active = false;
    };
  }, [router]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    setSuccess("");

    try {
      if (!formData.email.trim()) {
        throw new Error("Email is required");
      }
      if (!formData.password.trim()) {
        throw new Error("Password is required");
      }

      await authService.login(formData.email.trim(), formData.password);
      setSuccess("Signed in! Redirecting to admin dashboard...");
      router.replace("/adminKottaram");
    } catch (err) {
      setError(extractApiError(err, "Login failed. Please check your credentials."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-88px)] bg-primary/30 py-8 sm:py-12 flex items-center relative">
      <Head>
        <title>Admin Access | Ajay Nair</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <Circles />

      <div className="container mx-auto px-4 md:px-6 max-w-5xl relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Intro Column */}
          <div className="lg:col-span-6 text-center lg:text-left">
            <motion.h1
              variants={fadeIn("right", 0.12)}
              initial="hidden"
              animate="show"
              className="h2 mb-4"
            >
              <span className="text-accent">Admin</span> Access
            </motion.h1>

            <motion.p
              variants={fadeIn("right", 0.18)}
              initial="hidden"
              animate="show"
              className="max-w-md mx-auto lg:mx-0 text-muted text-sm sm:text-base"
            >
              Sign in with your administrator credentials to manage profile details,
              skills, experience, featured projects, and visitor messages.
            </motion.p>
          </div>

          {/* Login Card */}
          <motion.div
            variants={fadeIn("left", 0.16)}
            initial="hidden"
            animate="show"
            className="lg:col-span-6 w-full max-w-md mx-auto lg:max-w-none"
          >
            <div className="bg-secondary/85 backdrop-blur-md border border-line/15 rounded-2xl p-6 sm:p-8 shadow-xl">
              {error && (
                <div
                  role="alert"
                  className="mb-5 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/40 text-red-700 dark:text-red-300 text-sm font-medium text-left"
                >
                  {error}
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="mb-5 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-700 dark:text-emerald-300 text-sm font-medium text-left"
                >
                  {success}
                </div>
              )}

              <form onSubmit={handleSubmit} className="flex flex-col gap-5 text-left">
                <div className="flex flex-col gap-2">
                  <label htmlFor="email" className="text-ink/90 text-sm font-medium">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    autoComplete="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={isSubmitting || checkingSession}
                    className="input"
                    placeholder="admin@example.com"
                    required
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="password" className="text-ink/90 text-sm font-medium">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      id="password"
                      name="password"
                      autoComplete="current-password"
                      value={formData.password}
                      onChange={handleInputChange}
                      disabled={isSubmitting || checkingSession}
                      className="input pr-12"
                      placeholder="Enter your password"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-muted hover:text-ink transition-colors cursor-pointer"
                    >
                      {showPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || checkingSession}
                  className="mt-2 h-[50px] w-full rounded-full bg-accent text-accent-ink font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer group shadow-sm"
                >
                  <span>
                    {checkingSession
                      ? "Checking session..."
                      : isSubmitting
                      ? "Signing In..."
                      : "Sign In"}
                  </span>
                  <BsArrowRight className="text-base group-hover:translate-x-1 transition-transform duration-200" />
                </button>
              </form>

              <p className="mt-5 text-center text-muted text-xs">
                Authorized access only.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Login;
