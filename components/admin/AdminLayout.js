import { useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  FaArrowLeft,
  FaBriefcase,
  FaEnvelope,
  FaExternalLinkAlt,
  FaHome,
  FaInfoCircle,
  FaSignOutAlt,
  FaUser,
} from "react-icons/fa";
import Circles from "../Circles";
import ConfirmDialog from "./ConfirmDialog";
import { authService } from "../../services";

const ADMIN_NAV = [
  { label: "Overview", path: "/adminKottaram", icon: FaHome },
  { label: "Profile", path: "/adminKottaram/profile", icon: FaUser },
  { label: "About", path: "/adminKottaram/about", icon: FaInfoCircle },
  { label: "Work", path: "/adminKottaram/work", icon: FaBriefcase },
  { label: "Contact", path: "/adminKottaram/contact", icon: FaEnvelope },
];

const AdminLayout = ({
  pageTitle = "Admin",
  headingAccent,
  headingRest,
  subtitle,
  previewHref,
  previewLabel = "Preview Live",
  hasUnsavedChanges = false,
  backHref,
  message,
  children,
}) => {
  const router = useRouter();
  const [confirmPreviewOpen, setConfirmPreviewOpen] = useState(false);

  const handleLogout = async () => {
    await authService.logout();
    router.replace("/anuvadamForEntering");
  };

  const handlePreviewClick = (e) => {
    if (hasUnsavedChanges) {
      e.preventDefault();
      setConfirmPreviewOpen(true);
    }
  };

  return (
    <div className="min-h-[calc(100vh-88px)] bg-primary/30 pt-2 pb-16 relative">
      <Head>
        <title>{pageTitle} | Portfolio Admin</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      <Circles />

      <div className="container mx-auto px-4 md:px-6 relative z-10 max-w-6xl">
        {/* Admin Navigation Pill Bar */}
        <nav
          aria-label="Admin sections"
          className="mb-8 p-2 rounded-2xl bg-secondary/85 backdrop-blur-md border border-line/15 shadow-sm flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex flex-wrap items-center gap-1.5">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = router.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-accent text-accent-ink font-semibold shadow-sm"
                      : "text-muted hover:text-ink hover:bg-primary/60"
                  }`}
                >
                  <Icon className="text-xs sm:text-sm" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium border border-line/15 bg-primary/50 text-ink hover:border-accent/60 hover:text-accent transition-colors"
            >
              <FaExternalLinkAlt className="text-[11px]" />
              <span>View Site</span>
            </a>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium border border-red-500/35 bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20 transition-colors cursor-pointer"
            >
              <FaSignOutAlt className="text-xs" />
              <span>Logout</span>
            </button>
          </div>
        </nav>

        {/* Page Heading Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              {backHref && (
                <Link
                  href={backHref}
                  aria-label="Back to Admin Overview"
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-line/15 bg-secondary text-ink hover:border-accent hover:text-accent transition-colors"
                >
                  <FaArrowLeft className="text-sm" />
                </Link>
              )}
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-semibold text-ink tracking-tight">
                {headingAccent && <span className="text-accent">{headingAccent} </span>}
                {headingRest}
              </h1>
            </div>
            {subtitle && (
              <p className="text-sm sm:text-base text-muted max-w-2xl">{subtitle}</p>
            )}
          </div>

          {previewHref && (
            <a
              href={previewHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handlePreviewClick}
              title={
                hasUnsavedChanges
                  ? "You have unsaved changes — preview shows saved live data"
                  : previewLabel
              }
              className="inline-flex items-center gap-2 self-start md:self-auto px-4 py-2.5 rounded-full border border-line/15 bg-secondary text-ink hover:border-accent/60 hover:text-accent text-xs sm:text-sm font-medium transition-colors"
            >
              <FaExternalLinkAlt className="text-xs" />
              <span>{previewLabel}</span>
            </a>
          )}
        </div>

        <ConfirmDialog
          open={confirmPreviewOpen}
          onOpenChange={setConfirmPreviewOpen}
          title="Unsaved Changes"
          description="You have unsaved edits in this form. Preview opens the currently saved live page without your unsaved changes."
          confirmLabel="Open Live Preview"
          cancelLabel="Stay & Save First"
          confirmTone="accent"
          onConfirm={() => {
            setConfirmPreviewOpen(false);
            if (typeof window !== "undefined" && previewHref) {
              window.open(previewHref, "_blank", "noopener,noreferrer");
            }
          }}
        />

        {/* Status Banner */}
        {message?.text && (
          <div
            role="status"
            aria-live="polite"
            className={`mb-6 px-4 py-3 rounded-xl border text-sm font-medium ${
              message.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-700 dark:text-emerald-300"
                : "bg-red-500/10 border-red-500/40 text-red-700 dark:text-red-300"
            }`}
          >
            {message.text}
          </div>
        )}

        {children}
      </div>
    </div>
  );
};

export default AdminLayout;
