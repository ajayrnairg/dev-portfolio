import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaBriefcase,
  FaDownload,
  FaEnvelope,
  FaInfoCircle,
  FaUser,
} from "react-icons/fa";
import { BsArrowRight } from "react-icons/bs";
import AdminLayout from "../../components/admin/AdminLayout";
import { useAdminAuth } from "../../hooks/useAdminAuth";
import { adminService } from "../../services";

const Admin = () => {
  const { isAuthenticated, loading, email } = useAdminAuth();
  const [resumeStats, setResumeStats] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    const loadStats = async () => {
      try {
        const data = await adminService.getResumeStats();
        if (active && data) {
          setResumeStats(data);
        }
      } catch {
        // Optional analytics card; hide gracefully if endpoint unavailable
      }
    };
    loadStats();
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  if (loading || !isAuthenticated) {
    return (
      <div className="min-h-[calc(100vh-88px)] flex items-center justify-center">
        <div className="text-muted text-sm font-medium">Verifying admin session...</div>
      </div>
    );
  }

  const adminSections = [
    {
      title: "Profile Management",
      description: "Update your hero headline, bio summary, full name, and resume PDF URL.",
      icon: FaUser,
      path: "/adminKottaram/profile",
    },
    {
      title: "About Section",
      description: "Manage bio stats, skill categories, experience, awards, and education/certs.",
      icon: FaInfoCircle,
      path: "/adminKottaram/about",
    },
    {
      title: "Work & Projects",
      description: "Edit the Work section intro, add or update projects, tech tags, and CTA links.",
      icon: FaBriefcase,
      path: "/adminKottaram/work",
    },
    {
      title: "Contact & Messages",
      description: "Update email/social links and review or delete visitor contact submissions.",
      icon: FaEnvelope,
      path: "/adminKottaram/contact",
    },
  ];

  const downloads = Array.isArray(resumeStats?.downloads) ? resumeStats.downloads : [];
  const totalDownloads =
    typeof resumeStats?.total === "number" ? resumeStats.total : downloads.length;

  return (
    <AdminLayout
      pageTitle="Admin Dashboard"
      headingAccent="Admin"
      headingRest="Dashboard"
      subtitle={
        email
          ? `Signed in as ${email}. Manage every section of your live portfolio below.`
          : "Manage every section of your live portfolio below."
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">
        {adminSections.map((section) => {
          const Icon = section.icon;
          return (
            <Link
              key={section.path}
              href={section.path}
              className="group bg-secondary/85 backdrop-blur-md border border-line/15 hover:border-accent/60 rounded-2xl p-6 shadow-md transition-all duration-200 flex flex-col justify-between text-left"
            >
              <div>
                <div className="w-11 h-11 rounded-xl bg-accent/15 border border-accent/30 text-accent flex items-center justify-center mb-4 group-hover:bg-accent group-hover:text-accent-ink transition-colors duration-200">
                  <Icon className="text-lg" />
                </div>
                <h2 className="text-ink font-semibold text-lg mb-1.5 group-hover:text-accent transition-colors">
                  {section.title}
                </h2>
                <p className="text-muted text-sm leading-relaxed">
                  {section.description}
                </p>
              </div>
              <div className="mt-5 flex items-center gap-1.5 text-xs font-semibold text-accent">
                <span>Open section</span>
                <BsArrowRight className="text-sm group-hover:translate-x-1 transition-transform duration-200" />
              </div>
            </Link>
          );
        })}
      </div>

      {resumeStats && (
        <div className="bg-secondary/85 backdrop-blur-md border border-line/15 rounded-2xl p-6 shadow-md">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent/15 border border-accent/30 text-accent flex items-center justify-center">
                <FaDownload />
              </div>
              <div>
                <h2 className="text-ink font-semibold text-base">
                  Resume Download Activity
                </h2>
                <p className="text-muted text-xs">
                  Protected admin analytics (total recorded downloads: {totalDownloads})
                </p>
              </div>
            </div>
          </div>

          {downloads.length === 0 ? (
            <p className="text-muted text-sm">No resume downloads recorded yet.</p>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto custom-scrollbar pr-1">
              {downloads.slice(0, 10).map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-primary/60 border border-line/10 text-xs"
                >
                  <span className="text-ink font-medium">
                    {item.ipAddress || "Unknown IP"}
                  </span>
                  <span className="text-muted truncate max-w-md">
                    {item.userAgent || "Unknown client"}
                  </span>
                  <span className="text-accent font-medium">
                    {item.downloadedAt
                      ? new Date(item.downloadedAt).toLocaleString()
                      : ""}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </AdminLayout>
  );
};

export default Admin;
