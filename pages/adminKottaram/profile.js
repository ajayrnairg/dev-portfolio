import { useEffect, useState } from "react";
import { FaExternalLinkAlt, FaSave, FaUndo } from "react-icons/fa";
import AdminLayout from "../../components/admin/AdminLayout";
import { useAdminAuth } from "../../hooks/useAdminAuth";
import { useUnsavedChangesWarning } from "../../hooks/useUnsavedChangesWarning";
import { adminService, extractApiError, profileService } from "../../services";
import { isValidHttpOrRelativeUrl, sanitizeUrl } from "../../lib/urlUtils";

const EMPTY_PROFILE = {
  name: "",
  headline: "",
  subHeadline: "",
  resumeUrl: "",
};

const AdminProfile = () => {
  const { isAuthenticated, loading: authLoading } = useAdminAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileData, setProfileData] = useState(EMPTY_PROFILE);
  const [originalData, setOriginalData] = useState(EMPTY_PROFILE);
  const [preservedContact, setPreservedContact] = useState({});
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    if (!isAuthenticated) return;
    loadProfileData();
  }, [isAuthenticated]);

  const loadProfileData = async () => {
    setLoading(true);
    try {
      const data = await profileService.getProfile({ force: true });
      const mapped = {
        name: data?.name || "",
        headline: data?.headline || "",
        subHeadline: data?.subHeadline || "",
        resumeUrl: data?.resumeUrl || "",
      };
      setProfileData(mapped);
      setOriginalData(mapped);
      setPreservedContact({
        email: data?.email || null,
        linkedinUrl: data?.linkedinUrl || null,
        githubUrl: data?.githubUrl || null,
        youtubeUrl: data?.youtubeUrl || null,
        instagramUrl: data?.instagramUrl || null,
        facebookUrl: data?.facebookUrl || null,
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: extractApiError(error, "Failed to load profile data."),
      });
    } finally {
      setLoading(false);
    }
  };

  const hasChanges = JSON.stringify(profileData) !== JSON.stringify(originalData);
  useUnsavedChangesWarning(hasChanges);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
    if (message.text) setMessage({ type: "", text: "" });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (!profileData.name.trim() || !profileData.headline.trim() || !profileData.subHeadline.trim()) {
      setMessage({ type: "error", text: "Name, headline, and sub headline are required." });
      return;
    }
    if (!isValidHttpOrRelativeUrl(profileData.resumeUrl, { allowRelative: true })) {
      setMessage({ type: "error", text: "Please enter a valid http(s) Resume URL." });
      return;
    }

    setSaving(true);
    try {
      await adminService.updateProfile({
        ...preservedContact,
        name: profileData.name.trim(),
        headline: profileData.headline.trim(),
        subHeadline: profileData.subHeadline.trim(),
        resumeUrl: profileData.resumeUrl.trim(),
      });
      setOriginalData(profileData);
      setMessage({ type: "success", text: "Profile updated successfully!" });
    } catch (error) {
      setMessage({
        type: "error",
        text: extractApiError(error, "Failed to update profile. Please try again."),
      });
    } finally {
      setSaving(false);
    }
  };

  const safeResumePreview = sanitizeUrl(profileData.resumeUrl);
  const subHeadlineLen = (profileData.subHeadline || "").length;

  if (authLoading || !isAuthenticated || loading) {
    return (
      <div className="min-h-[calc(100vh-88px)] flex items-center justify-center">
        <div className="text-muted text-sm font-medium">Loading profile data...</div>
      </div>
    );
  }

  return (
    <AdminLayout
      pageTitle="Profile Management"
      headingAccent="Profile"
      headingRest="Management"
      subtitle="Update your homepage hero headline, bio summary, and resume PDF link."
      backHref="/adminKottaram"
      previewHref="/"
      previewLabel="Preview Homepage"
      hasUnsavedChanges={hasChanges}
      message={message}
    >
      <div className="bg-secondary/85 backdrop-blur-md border border-line/15 rounded-2xl p-6 sm:p-8 shadow-lg max-w-3xl">
        <form onSubmit={handleSave} className="flex flex-col gap-6 text-left">
          <div className="flex flex-col gap-2">
            <label htmlFor="name" className="text-ink/90 text-sm font-medium">
              Full Name <span className="text-accent">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={profileData.name}
              onChange={handleInputChange}
              maxLength={255}
              className="input"
              placeholder="Your full name"
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="headline" className="text-ink/90 text-sm font-medium">
              Headline <span className="text-accent">*</span>
            </label>
            <input
              type="text"
              id="headline"
              name="headline"
              value={profileData.headline}
              onChange={handleInputChange}
              maxLength={255}
              className="input"
              placeholder="e.g., Transforming Ideas Into Scalable Architecture"
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="subHeadline" className="text-ink/90 text-sm font-medium">
                Sub Headline <span className="text-accent">*</span>
              </label>
              <span
                className={`text-xs ${
                  subHeadlineLen > 450 ? "text-amber-500" : "text-muted"
                }`}
              >
                {subHeadlineLen}/500 characters
              </span>
            </div>
            <textarea
              id="subHeadline"
              name="subHeadline"
              value={profileData.subHeadline}
              onChange={handleInputChange}
              rows={4}
              maxLength={500}
              className="textarea !h-auto"
              placeholder="Brief description of your expertise and experience"
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="resumeUrl" className="text-ink/90 text-sm font-medium">
                Resume URL <span className="text-accent">*</span>
              </label>
              {safeResumePreview && (
                <a
                  href={safeResumePreview}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline"
                >
                  <span>Open current PDF</span>
                  <FaExternalLinkAlt className="text-[10px]" />
                </a>
              )}
            </div>
            <input
              type="url"
              id="resumeUrl"
              name="resumeUrl"
              value={profileData.resumeUrl}
              onChange={handleInputChange}
              maxLength={1000}
              className="input"
              placeholder="https://res.cloudinary.com/.../resume.pdf"
              required
            />
            <p className="text-muted text-xs">
              Public Resume downloads on the header track analytics and serve from this URL.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line/10">
            <div className="text-xs font-medium">
              {hasChanges ? (
                <span className="text-accent">You have unsaved changes</span>
              ) : (
                <span className="text-muted">All changes saved</span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {hasChanges && (
                <button
                  type="button"
                  onClick={() => setProfileData(originalData)}
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-line/15 bg-primary/60 text-ink text-sm font-medium hover:border-accent/60 transition-colors cursor-pointer"
                >
                  <FaUndo className="text-xs" />
                  <span>Discard</span>
                </button>
              )}
              <button
                type="submit"
                disabled={saving || !hasChanges}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-accent text-accent-ink font-semibold text-sm hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm"
              >
                <FaSave className="text-sm" />
                <span>{saving ? "Saving..." : "Save Changes"}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
};

export default AdminProfile;
