import { useEffect, useState } from "react";
import { FaEdit, FaPlus, FaSave, FaTrash, FaTimes } from "react-icons/fa";
import AdminLayout from "../../components/admin/AdminLayout";
import ConfirmDialog from "../../components/admin/ConfirmDialog";
import { useAdminAuth } from "../../hooks/useAdminAuth";
import { useUnsavedChangesWarning } from "../../hooks/useUnsavedChangesWarning";
import { adminService, extractApiError, workService } from "../../services";
import { CTA_ICON_OPTIONS, TECH_STACK_LIST, TECH_STACK_META } from "../../lib/icons";
import { isValidHttpOrRelativeUrl, sanitizeUrl } from "../../lib/urlUtils";

const EMPTY_PROJECT_FORM = {
  title: "",
  description: "",
  thumbnailPath: "",
  techStack: [],
  ctaLinks: [],
};

const AdminWork = () => {
  const { isAuthenticated, loading: authLoading } = useAdminAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingIntro, setSavingIntro] = useState(false);
  const [projects, setProjects] = useState([]);
  const [workIntro, setWorkIntro] = useState({ title: "", description: "" });
  const [origWorkIntro, setOrigWorkIntro] = useState({ title: "", description: "" });
  const [editingProject, setEditingProject] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(EMPTY_PROJECT_FORM);
  const [origFormData, setOrigFormData] = useState(EMPTY_PROJECT_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    if (!isAuthenticated) return;
    loadWorkData();
  }, [isAuthenticated]);

  const loadWorkData = async () => {
    setLoading(true);
    try {
      const data = await workService.getWork();
      setProjects(data?.projects || []);
      const intro = {
        title: data?.title || "Featured Engineering",
        description: data?.description || "",
      };
      setWorkIntro(intro);
      setOrigWorkIntro(intro);
    } catch (error) {
      setMessage({
        type: "error",
        text: extractApiError(error, "Failed to load projects."),
      });
    } finally {
      setLoading(false);
    }
  };

  const isIntroDirty =
    JSON.stringify(workIntro) !== JSON.stringify(origWorkIntro);
  const isProjectDirty =
    showForm && JSON.stringify(formData) !== JSON.stringify(origFormData);
  useUnsavedChangesWarning(isIntroDirty || isProjectDirty);

  const handleSaveIntro = async (e) => {
    e.preventDefault();
    if (!workIntro.title.trim() || !workIntro.description.trim()) {
      setMessage({ type: "error", text: "Work section title and description are required." });
      return;
    }
    setSavingIntro(true);
    setMessage({ type: "", text: "" });
    try {
      await adminService.updateWorkSection({
        title: workIntro.title.trim(),
        description: workIntro.description.trim(),
      });
      setOrigWorkIntro(workIntro);
      setMessage({ type: "success", text: "Work section intro updated!" });
    } catch (error) {
      setMessage({
        type: "error",
        text: extractApiError(error, "Failed to update Work section intro."),
      });
    } finally {
      setSavingIntro(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const toggleTech = (techValue) => {
    setFormData((prev) => {
      const current = prev.techStack || [];
      return current.includes(techValue)
        ? { ...prev, techStack: current.filter((t) => t !== techValue) }
        : { ...prev, techStack: [...current, techValue] };
    });
  };

  const addCtaLink = () => {
    setFormData((prev) => ({
      ...prev,
      ctaLinks: [
        ...(prev.ctaLinks || []),
        { label: "View Code", iconName: "FaGithub", url: "" },
      ],
    }));
  };

  const updateCtaLink = (index, field, value) => {
    setFormData((prev) => {
      const links = [...prev.ctaLinks];
      const next = { ...links[index], [field]: value };
      if (field === "iconName" && !next.label?.trim()) {
        const preset = CTA_ICON_OPTIONS.find((opt) => opt.value === value);
        if (preset) next.label = preset.defaultTitle;
      }
      links[index] = next;
      return { ...prev, ctaLinks: links };
    });
  };

  const removeCtaLink = (index) => {
    setFormData((prev) => ({
      ...prev,
      ctaLinks: prev.ctaLinks.filter((_, i) => i !== index),
    }));
  };

  const resetForm = () => {
    setFormData(EMPTY_PROJECT_FORM);
    setOrigFormData(EMPTY_PROJECT_FORM);
    setEditingProject(null);
    setShowForm(false);
  };

  const handleAddProject = () => {
    setFormData(EMPTY_PROJECT_FORM);
    setOrigFormData(EMPTY_PROJECT_FORM);
    setEditingProject(null);
    setShowForm(true);
    setMessage({ type: "", text: "" });
  };

  const handleEditProject = (project) => {
    // Normalize GET /api/v1/work LinkDTO ({ title, icon, url }) -> admin payload ({ label, iconName, url })
    const normalizedLinks = (project.ctaLinks || []).map((link) => ({
      label: link.label || link.title || "",
      iconName: link.iconName || link.icon || "FaGithub",
      url: link.url || "",
    }));
    const populated = {
      title: project.title || "",
      description: project.description || "",
      thumbnailPath: project.thumbnailPath || project.path || "",
      techStack: Array.isArray(project.techStack) ? [...project.techStack] : [],
      ctaLinks: normalizedLinks,
    };
    setFormData(populated);
    setOrigFormData(JSON.parse(JSON.stringify(populated)));
    setEditingProject(project);
    setShowForm(true);
    setMessage({ type: "", text: "" });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (!formData.title.trim() || !formData.description.trim()) {
      setMessage({ type: "error", text: "Project title and description are required." });
      return;
    }

    const thumb = (formData.thumbnailPath || "").trim();
    if (thumb && !isValidHttpOrRelativeUrl(thumb, { allowRelative: true })) {
      setMessage({
        type: "error",
        text: "Thumbnail must be a valid http(s) URL or relative path starting with /.",
      });
      return;
    }

    const normalizedLinks = [];
    for (let i = 0; i < (formData.ctaLinks || []).length; i++) {
      const link = formData.ctaLinks[i];
      const label = (link.label || link.title || "").trim();
      const iconName = (link.iconName || link.icon || "FaGithub").trim();
      const url = (link.url || "").trim();
      if (!label || !url) {
        setMessage({
          type: "error",
          text: `CTA link #${i + 1} requires both a label and a URL.`,
        });
        return;
      }
      if (!isValidHttpOrRelativeUrl(url, { allowRelative: false })) {
        setMessage({
          type: "error",
          text: `CTA link #${i + 1} URL must start with http:// or https://.`,
        });
        return;
      }
      normalizedLinks.push({ label, iconName, url });
    }

    setSaving(true);
    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        thumbnailPath: thumb || "/thumb1.jpg",
        techStack: formData.techStack || [],
        ctaLinks: normalizedLinks,
      };

      if (editingProject) {
        await adminService.updateProject(editingProject.id, payload);
        setMessage({ type: "success", text: "Project updated successfully!" });
      } else {
        await adminService.createProject(payload);
        setMessage({ type: "success", text: "Project created successfully!" });
      }

      resetForm();
      await loadWorkData();
    } catch (error) {
      setMessage({
        type: "error",
        text: extractApiError(error, "Failed to save project. Please try again."),
      });
    } finally {
      setSaving(false);
    }
  };

  const confirmDeleteProject = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminService.deleteProject(deleteTarget.id);
      setMessage({ type: "success", text: `"${deleteTarget.title}" deleted successfully!` });
      setDeleteTarget(null);
      await loadWorkData();
    } catch (error) {
      setMessage({
        type: "error",
        text: extractApiError(error, "Failed to delete project."),
      });
    } finally {
      setDeleting(false);
    }
  };

  if (authLoading || !isAuthenticated || loading) {
    return (
      <div className="min-h-[calc(100vh-88px)] flex items-center justify-center">
        <div className="text-muted text-sm font-medium">Loading projects...</div>
      </div>
    );
  }

  const safePreviewThumb =
    sanitizeUrl(formData.thumbnailPath, { allowRelative: true }) || "/thumb1.jpg";

  return (
    <AdminLayout
      pageTitle="Work Management"
      headingAccent="Work &"
      headingRest="Projects"
      subtitle="Edit the Work page introduction and manage featured engineering projects."
      backHref="/adminKottaram"
      previewHref="/work"
      previewLabel="Preview Work Page"
      hasUnsavedChanges={isIntroDirty || isProjectDirty}
      message={message}
    >
      <div className="space-y-8 text-left">
        {/* Work Section Intro Card */}
        <form
          onSubmit={handleSaveIntro}
          className="bg-secondary/85 backdrop-blur-md border border-line/15 rounded-2xl p-6 shadow-md space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-ink font-semibold text-base sm:text-lg">
              Work Section Intro
            </h2>
            <button
              type="submit"
              disabled={savingIntro || !isIntroDirty}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent text-accent-ink font-semibold text-xs hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition-all"
            >
              <FaSave />
              <span>{savingIntro ? "Saving..." : "Save Intro"}</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="work-intro-title" className="text-xs font-medium text-ink/85">
                Section Title
              </label>
              <input
                id="work-intro-title"
                type="text"
                value={workIntro.title}
                onChange={(e) => setWorkIntro((p) => ({ ...p, title: e.target.value }))}
                maxLength={255}
                className="input !h-[44px] text-sm"
                required
              />
            </div>
            <div className="md:col-span-2 flex flex-col gap-1.5">
              <label htmlFor="work-intro-desc" className="text-xs font-medium text-ink/85">
                Section Description
              </label>
              <textarea
                id="work-intro-desc"
                value={workIntro.description}
                onChange={(e) => setWorkIntro((p) => ({ ...p, description: e.target.value }))}
                rows={2}
                maxLength={2000}
                className="textarea !h-auto text-sm"
                required
              />
            </div>
          </div>
        </form>

        {/* Projects Section: Either Editor Form or Projects Grid */}
        {showForm ? (
          <div className="bg-secondary/85 backdrop-blur-md border border-line/15 rounded-2xl p-6 sm:p-8 shadow-lg">
            <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-line/10">
              <h2 className="text-xl font-semibold text-ink">
                {editingProject ? `Edit: ${editingProject.title}` : "Add New Project"}
              </h2>
              <button
                type="button"
                onClick={resetForm}
                aria-label="Close project editor"
                className="p-2 rounded-full border border-line/15 text-muted hover:text-ink hover:border-accent transition-colors cursor-pointer"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-5">
                  <div className="flex flex-col gap-2">
                    <label htmlFor="title" className="text-ink/90 text-sm font-medium">
                      Title <span className="text-accent">*</span>
                    </label>
                    <input
                      type="text"
                      id="title"
                      name="title"
                      value={formData.title}
                      onChange={handleInputChange}
                      maxLength={255}
                      className="input"
                      placeholder="Project title"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label htmlFor="description" className="text-ink/90 text-sm font-medium">
                      Description <span className="text-accent">*</span>
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      rows={4}
                      maxLength={5000}
                      className="textarea !h-auto"
                      placeholder="Project description"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-2">
                    <label htmlFor="thumbnailPath" className="text-ink/90 text-sm font-medium">
                      Image URL or Local Path (Optional)
                    </label>
                    <input
                      type="text"
                      id="thumbnailPath"
                      name="thumbnailPath"
                      value={formData.thumbnailPath}
                      onChange={handleInputChange}
                      maxLength={1000}
                      className="input"
                      placeholder="/thumb1.jpg or https://res.cloudinary.com/..."
                    />
                    <p className="text-muted text-xs">
                      Accepts relative paths (e.g., <code>/thumb1.jpg</code>) or external{" "}
                      <code>https://</code> image URLs. Leave blank for default.
                    </p>
                  </div>
                </div>

                {/* Live Thumbnail Preview */}
                <div className="flex flex-col gap-2">
                  <span className="text-ink/90 text-sm font-medium">Thumbnail Preview</span>
                  <div className="w-full aspect-[5/3] rounded-xl overflow-hidden border border-line/15 bg-primary/60">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={safePreviewThumb}
                      alt="Project thumbnail preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>

              {/* Tech Stack Selector */}
              <div className="flex flex-col gap-2">
                <span className="text-ink/90 text-sm font-medium">
                  Technologies ({formData.techStack?.length || 0} selected)
                </span>
                <div className="flex flex-wrap gap-2 bg-primary/50 border border-line/15 rounded-xl p-4">
                  {TECH_STACK_LIST.map((tech) => {
                    const isSelected = formData.techStack?.includes(tech.value);
                    const TechIcon = tech.icon;
                    return (
                      <button
                        key={tech.value}
                        type="button"
                        onClick={() => toggleTech(tech.value)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-full border transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-accent text-accent-ink border-accent font-semibold"
                            : "bg-secondary text-ink border-line/15 hover:border-accent/60"
                        }`}
                      >
                        <TechIcon className="text-sm" />
                        <span>{tech.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* CTA Links Builder */}
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-ink/90 text-sm font-medium">
                    Call-to-Action Links (Optional)
                  </span>
                  <button
                    type="button"
                    onClick={addCtaLink}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-accent/15 border border-accent/40 text-accent hover:bg-accent hover:text-accent-ink text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <FaPlus />
                    <span>Add Link</span>
                  </button>
                </div>

                {(formData.ctaLinks || []).length === 0 ? (
                  <div className="text-muted text-xs bg-primary/50 border border-line/10 p-4 rounded-xl">
                    No CTA links added yet. Click &ldquo;Add Link&rdquo; for GitHub, Live Demo, Video Demo, or Paper links.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {formData.ctaLinks.map((link, index) => (
                      <div
                        key={index}
                        className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center bg-primary/60 p-3 rounded-xl border border-line/10"
                      >
                        <div className="md:col-span-3">
                          <label htmlFor={`cta-icon-${index}`} className="sr-only">
                            Link Icon
                          </label>
                          <select
                            id={`cta-icon-${index}`}
                            value={link.iconName || "FaGithub"}
                            onChange={(e) => updateCtaLink(index, "iconName", e.target.value)}
                            className="input !h-[42px] text-xs"
                          >
                            {CTA_ICON_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="md:col-span-3">
                          <label htmlFor={`cta-label-${index}`} className="sr-only">
                            Link Title
                          </label>
                          <input
                            id={`cta-label-${index}`}
                            type="text"
                            value={link.label || ""}
                            onChange={(e) => updateCtaLink(index, "label", e.target.value)}
                            maxLength={50}
                            className="input !h-[42px] text-xs"
                            placeholder="Link Label (e.g., View Code)"
                            required
                          />
                        </div>
                        <div className="md:col-span-5">
                          <label htmlFor={`cta-url-${index}`} className="sr-only">
                            Link URL
                          </label>
                          <input
                            id={`cta-url-${index}`}
                            type="url"
                            value={link.url || ""}
                            onChange={(e) => updateCtaLink(index, "url", e.target.value)}
                            maxLength={1000}
                            className="input !h-[42px] text-xs"
                            placeholder="https://..."
                            required
                          />
                        </div>
                        <div className="md:col-span-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => removeCtaLink(index)}
                            aria-label={`Remove CTA link ${index + 1}`}
                            className="p-2 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-500/15 transition-colors cursor-pointer"
                          >
                            <FaTrash className="text-xs" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-line/10">
                <button
                  type="button"
                  onClick={resetForm}
                  disabled={saving}
                  className="px-5 py-2.5 rounded-full border border-line/15 bg-primary/60 text-ink text-sm font-medium hover:border-accent/60 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-accent text-accent-ink font-semibold text-sm hover:opacity-90 transition-all disabled:opacity-50 cursor-pointer shadow-sm"
                >
                  <FaSave />
                  <span>{saving ? "Saving..." : "Save Project"}</span>
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="bg-secondary/85 backdrop-blur-md border border-line/15 rounded-2xl p-6 sm:p-8 shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <h2 className="text-xl font-semibold text-ink">
                Your Projects ({projects.length})
              </h2>
              <button
                type="button"
                onClick={handleAddProject}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-accent text-accent-ink font-semibold text-xs sm:text-sm hover:opacity-90 transition-all cursor-pointer shadow-sm"
              >
                <FaPlus />
                <span>Add Project</span>
              </button>
            </div>

            {projects.length === 0 ? (
              <div className="text-muted text-center py-10 text-sm">
                No projects yet. Click &ldquo;Add Project&rdquo; to create your first one.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((project) => {
                  const thumb =
                    sanitizeUrl(project.thumbnailPath || project.path, {
                      allowRelative: true,
                    }) || "/thumb1.jpg";
                  return (
                    <div
                      key={project.id}
                      className="bg-primary/60 border border-line/10 hover:border-accent/40 rounded-xl p-4 flex flex-col justify-between gap-4 transition-colors"
                    >
                      <div className="flex gap-4 items-start">
                        <div className="w-24 aspect-[5/3] rounded-lg overflow-hidden border border-line/15 shrink-0 bg-secondary">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={thumb}
                            alt={project.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="text-ink font-semibold text-base mb-1 line-clamp-1">
                            {project.title}
                          </h3>
                          <p className="text-muted text-xs leading-relaxed line-clamp-2 mb-2.5">
                            {project.description}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {(project.techStack || []).map((tech, idx) => {
                              const label = TECH_STACK_META[tech]?.label || tech;
                              return (
                                <span
                                  key={idx}
                                  className="px-2 py-0.5 rounded-md bg-accent/15 border border-accent/25 text-accent text-[11px] font-medium"
                                >
                                  {label}
                                </span>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-3 border-t border-line/10">
                        <span className="text-xs text-muted">
                          {(project.ctaLinks || []).length} CTA link(s)
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleEditProject(project)}
                            aria-label={`Edit ${project.title}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-line/15 bg-secondary text-ink hover:border-accent hover:text-accent text-xs font-medium transition-colors cursor-pointer"
                          >
                            <FaEdit />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(project)}
                            aria-label={`Delete ${project.title}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400 hover:bg-red-500/20 text-xs font-medium transition-colors cursor-pointer"
                          >
                            <FaTrash />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete Project"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete Project"
        isBusy={deleting}
        onConfirm={confirmDeleteProject}
      />
    </AdminLayout>
  );
};

export default AdminWork;
