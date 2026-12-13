import { useEffect, useState } from "react";
import { FaCheckSquare, FaEnvelope, FaSave, FaTrash, FaUndo } from "react-icons/fa";
import AdminLayout from "../../components/admin/AdminLayout";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import { useAdminAuth } from "../../hooks/useAdminAuth";
import { useUnsavedChangesWarning } from "../../hooks/useUnsavedChangesWarning";
import { adminService, extractApiError, profileService } from "../../services";
import { isValidHttpOrRelativeUrl } from "../../lib/urlUtils";

const EMPTY_CONTACT = {
  email: "",
  linkedinUrl: "",
  githubUrl: "",
  youtubeUrl: "",
  instagramUrl: "",
  facebookUrl: "",
};

const SOCIAL_FIELDS = [
  { name: "linkedinUrl", label: "LinkedIn URL", placeholder: "https://linkedin.com/in/..." },
  { name: "githubUrl", label: "GitHub URL", placeholder: "https://github.com/..." },
  { name: "youtubeUrl", label: "YouTube URL", placeholder: "https://youtube.com/..." },
  { name: "instagramUrl", label: "Instagram URL", placeholder: "https://instagram.com/..." },
  { name: "facebookUrl", label: "Facebook URL", placeholder: "https://facebook.com/..." },
];

const AdminContact = () => {
  const { isAuthenticated, loading: authLoading } = useAdminAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [contactData, setContactData] = useState(EMPTY_CONTACT);
  const [originalData, setOriginalData] = useState(EMPTY_CONTACT);
  const [submissions, setSubmissions] = useState([]);
  const [selectedSubmissions, setSelectedSubmissions] = useState([]);
  const [activeTab, setActiveTab] = useState("info");
  const [deleteIdsTarget, setDeleteIdsTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    if (!isAuthenticated) return;
    loadContactData();
    loadSubmissions();
  }, [isAuthenticated]);

  const loadContactData = async () => {
    setLoading(true);
    try {
      const data = await profileService.getProfile({ force: true });
      const mapped = {
        email: data?.email || "",
        linkedinUrl: data?.linkedinUrl || "",
        githubUrl: data?.githubUrl || "",
        youtubeUrl: data?.youtubeUrl || "",
        instagramUrl: data?.instagramUrl || "",
        facebookUrl: data?.facebookUrl || "",
      };
      setContactData(mapped);
      setOriginalData(mapped);
    } catch (error) {
      setMessage({
        type: "error",
        text: extractApiError(error, "Failed to load contact info."),
      });
    } finally {
      setLoading(false);
    }
  };

  const loadSubmissions = async () => {
    try {
      const data = await adminService.getContactSubmissions();
      setSubmissions(Array.isArray(data) ? data : []);
      setSelectedSubmissions([]);
    } catch (error) {
      setMessage({
        type: "error",
        text: extractApiError(error, "Failed to load contact submissions."),
      });
    }
  };

  const hasChanges = JSON.stringify(contactData) !== JSON.stringify(originalData);
  useUnsavedChangesWarning(hasChanges);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setContactData((prev) => ({ ...prev, [name]: value }));
    if (message.text) setMessage({ type: "", text: "" });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (!contactData.email.trim()) {
      setMessage({ type: "error", text: "Email is required." });
      return;
    }

    for (const field of SOCIAL_FIELDS) {
      const val = (contactData[field.name] || "").trim();
      if (val && !isValidHttpOrRelativeUrl(val, { allowRelative: false })) {
        setMessage({
          type: "error",
          text: `${field.label} must start with http:// or https://.`,
        });
        return;
      }
    }

    setSaving(true);
    try {
      await adminService.updateContact({
        email: contactData.email.trim(),
        linkedinUrl: (contactData.linkedinUrl || "").trim(),
        githubUrl: (contactData.githubUrl || "").trim(),
        youtubeUrl: (contactData.youtubeUrl || "").trim(),
        instagramUrl: (contactData.instagramUrl || "").trim(),
        facebookUrl: (contactData.facebookUrl || "").trim(),
      });
      setOriginalData(contactData);
      setMessage({ type: "success", text: "Contact information updated successfully!" });
    } catch (error) {
      setMessage({
        type: "error",
        text: extractApiError(error, "Failed to update contact information."),
      });
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteIdsTarget || deleteIdsTarget.length === 0) return;
    setDeleting(true);
    try {
      await adminService.bulkDeleteContactSubmissions(deleteIdsTarget);
      setMessage({
        type: "success",
        text:
          deleteIdsTarget.length === 1
            ? "Submission deleted successfully!"
            : `${deleteIdsTarget.length} submissions deleted successfully!`,
      });
      setDeleteIdsTarget(null);
      await loadSubmissions();
    } catch (error) {
      setMessage({
        type: "error",
        text: extractApiError(error, "Failed to delete submission(s)."),
      });
    } finally {
      setDeleting(false);
    }
  };

  const toggleSelection = (id) => {
    setSelectedSubmissions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedSubmissions.length === submissions.length) {
      setSelectedSubmissions([]);
    } else {
      setSelectedSubmissions(submissions.map((s) => s.id));
    }
  };

  const switchTab = (nextTab) => {
    setActiveTab(nextTab);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (authLoading || !isAuthenticated || loading) {
    return (
      <div className="min-h-[calc(100vh-88px)] flex items-center justify-center">
        <div className="text-muted text-sm font-medium">Loading contact data...</div>
      </div>
    );
  }

  return (
    <AdminLayout
      pageTitle="Contact Management"
      headingAccent="Contact &"
      headingRest="Submissions"
      subtitle="Manage public social/email links and review messages sent through your portfolio."
      backHref="/adminKottaram"
      previewHref="/contact"
      previewLabel="Preview Contact Page"
      hasUnsavedChanges={hasChanges}
      message={message}
    >
      {/* Tabs */}
      <div role="tablist" aria-label="Contact sections" className="flex flex-wrap gap-2 mb-6">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "info"}
          onClick={() => switchTab("info")}
          className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
            activeTab === "info"
              ? "bg-accent text-accent-ink border-accent font-semibold"
              : "bg-secondary text-ink border-line/15 hover:border-accent/60 hover:text-accent"
          }`}
        >
          Contact Info
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "submissions"}
          onClick={() => switchTab("submissions")}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
            activeTab === "submissions"
              ? "bg-accent text-accent-ink border-accent font-semibold"
              : "bg-secondary text-ink border-line/15 hover:border-accent/60 hover:text-accent"
          }`}
        >
          <span>Submissions</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
              activeTab === "submissions"
                ? "bg-accent-ink/20 text-accent-ink"
                : "bg-accent/15 text-accent"
            }`}
          >
            {submissions.length}
          </span>
        </button>
      </div>

      <div className="bg-secondary/85 backdrop-blur-md border border-line/15 rounded-2xl p-6 sm:p-8 shadow-lg text-left">
        {activeTab === "info" ? (
          <form onSubmit={handleSave} className="space-y-5 max-w-3xl">
            <h2 className="text-xl font-semibold text-ink">Contact &amp; Social Links</h2>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="email"
                className="text-ink/90 text-sm font-medium flex items-center gap-2"
              >
                <FaEnvelope className="text-accent text-xs" />
                <span>
                  Public Email <span className="text-accent">*</span>
                </span>
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={contactData.email}
                onChange={handleInputChange}
                maxLength={255}
                className="input"
                placeholder="your.email@example.com"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SOCIAL_FIELDS.map((field) => (
                <div key={field.name} className="flex flex-col gap-1.5">
                  <label htmlFor={field.name} className="text-ink/90 text-xs font-medium">
                    {field.label}
                  </label>
                  <input
                    type="url"
                    id={field.name}
                    name={field.name}
                    value={contactData[field.name] || ""}
                    onChange={handleInputChange}
                    maxLength={500}
                    className="input !h-[46px] text-sm"
                    placeholder={field.placeholder}
                  />
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-line/10">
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
                    onClick={() => setContactData(originalData)}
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
                  <FaSave />
                  <span>{saving ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </div>
          </form>
        ) : (
          <div>
            <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
              <h2 className="text-xl font-semibold text-ink">
                Form Submissions ({submissions.length})
              </h2>

              {submissions.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={toggleSelectAll}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-line/15 bg-primary/60 text-ink hover:border-accent/60 hover:text-accent text-xs font-medium transition-colors cursor-pointer"
                  >
                    <FaCheckSquare />
                    <span>
                      {selectedSubmissions.length === submissions.length
                        ? "Deselect All"
                        : "Select All"}
                    </span>
                  </button>

                  {selectedSubmissions.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setDeleteIdsTarget(selectedSubmissions)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-red-500/40 bg-red-500/15 text-red-600 dark:text-red-400 hover:bg-red-500/25 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <FaTrash />
                      <span>Delete ({selectedSubmissions.length})</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {submissions.length === 0 ? (
              <div className="text-muted text-center py-10 text-sm">
                No contact submissions yet.
              </div>
            ) : (
              <div className="space-y-4">
                {submissions.map((submission) => (
                  <div
                    key={submission.id}
                    className="bg-primary/60 rounded-xl p-4 sm:p-5 border border-line/10 flex gap-4 items-start"
                  >
                    <input
                      type="checkbox"
                      aria-label={`Select message from ${submission.name}`}
                      checked={selectedSubmissions.includes(submission.id)}
                      onChange={() => toggleSelection(submission.id)}
                      className="mt-1 w-4 h-4 rounded cursor-pointer accent-amber-600 dark:accent-amber-500"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-start justify-between gap-2 mb-2.5">
                        <div>
                          <h3 className="text-ink font-semibold text-base">
                            {submission.name}
                          </h3>
                          <p className="text-accent text-xs sm:text-sm font-medium">
                            {submission.email}
                          </p>
                          {submission.createdAt && (
                            <p className="text-muted text-xs mt-0.5">
                              {new Date(submission.createdAt).toLocaleString()}
                            </p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setDeleteIdsTarget([submission.id])}
                          aria-label={`Delete submission from ${submission.name}`}
                          className="p-2 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-500/15 transition-colors cursor-pointer"
                        >
                          <FaTrash className="text-xs" />
                        </button>
                      </div>

                      {submission.subject && (
                        <div className="text-ink/90 text-sm mb-1.5">
                          <span className="font-semibold">Subject:</span> {submission.subject}
                        </div>
                      )}

                      <div className="text-muted text-sm whitespace-pre-wrap leading-relaxed">
                        {submission.message}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteIdsTarget && deleteIdsTarget.length > 0)}
        onOpenChange={(open) => {
          if (!open) setDeleteIdsTarget(null);
        }}
        title="Delete Submission(s)"
        description={`Are you sure you want to permanently delete ${
          deleteIdsTarget?.length === 1
            ? "this submission"
            : `${deleteIdsTarget?.length || 0} submissions`
        }?`}
        confirmLabel="Delete"
        isBusy={deleting}
        onConfirm={confirmDelete}
      />
    </AdminLayout>
  );
};

export default AdminContact;
