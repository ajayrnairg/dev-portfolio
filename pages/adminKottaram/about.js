import { useCallback, useEffect, useState } from "react";
import { FaPlus, FaSave, FaTrash, FaUndo } from "react-icons/fa";
import AdminLayout from "../../components/admin/AdminLayout";
import { useAdminAuth } from "../../hooks/useAdminAuth";
import { useUnsavedChangesWarning } from "../../hooks/useUnsavedChangesWarning";
import { aboutService, adminService, extractApiError } from "../../services";
import { SKILL_ICON_LIST, SKILL_ICON_MAP } from "../../lib/icons";

const EMPTY_DELETED = {
  experience: [],
  awards: [],
  certifications: [],
  skillCategories: [],
  skills: [],
};

const ABOUT_TABS = [
  { id: "bio", label: "Bio & Metrics" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "awards", label: "Awards" },
  { id: "certifications", label: "Education & Certs" },
];

let nextClientId = 1;
const makeKey = (prefix, id) =>
  id ? `${prefix}-db-${id}` : `${prefix}-new-${nextClientId++}`;

const AdminAbout = () => {
  const { isAuthenticated, loading: authLoading } = useAdminAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("bio");

  const [aboutData, setAboutData] = useState({
    title: "",
    description: "",
    yearsExperience: "",
    projectsCompleted: "",
    techDebtReduced: "",
    skills: [],
    experience: [],
    awards: [],
    certifications: [],
  });
  const [originalData, setOriginalData] = useState(null);
  const [deletedIds, setDeletedIds] = useState(EMPTY_DELETED);
  const [message, setMessage] = useState({ type: "", text: "" });

  const loadAboutData = useCallback(async () => {
    setLoading(true);
    try {
      const data = await aboutService.getAbout();
      const mapTimeline = (tabTitle, prefix) =>
        (data.tabs?.find((tab) => tab.title === tabTitle)?.info || []).map((item) => ({
          clientKey: makeKey(prefix, item.id),
          id: item.id || null,
          title: item.title || "",
          stage: item.stage || "",
          description: item.description || "",
        }));

      const skills = (data.tabs?.find((tab) => tab.title === "skills")?.info || []).map(
        (cat) => ({
          clientKey: makeKey("cat", cat.id),
          id: cat.id || null,
          title: cat.title || "",
          icons: (cat.icons || []).map((sk) => ({
            clientKey: makeKey("skill", sk.id),
            id: sk.id || null,
            title: sk.title || "",
            icon: sk.icon || "FaReact",
          })),
        })
      );

      const transformed = {
        title: data.leftSection?.title || "",
        description: data.leftSection?.description || "",
        yearsExperience: data.leftSection?.yearsExperience || "",
        projectsCompleted: data.leftSection?.projectsCompleted || "",
        techDebtReduced: data.leftSection?.techDebtReduced || "",
        skills,
        experience: mapTimeline("experience", "exp"),
        awards: mapTimeline("awards", "awd"),
        certifications: mapTimeline("certifications", "cert"),
      };

      setAboutData(transformed);
      setOriginalData(JSON.parse(JSON.stringify(transformed)));
      setDeletedIds(EMPTY_DELETED);
    } catch (error) {
      setMessage({
        type: "error",
        text: extractApiError(error, "Failed to load about data."),
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    loadAboutData();
  }, [isAuthenticated, loadAboutData]);

  const hasChanges =
    originalData !== null &&
    (JSON.stringify(aboutData) !== JSON.stringify(originalData) ||
      Object.values(deletedIds).some((arr) => arr.length > 0));

  useUnsavedChangesWarning(hasChanges);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setAboutData((prev) => ({ ...prev, [name]: value }));
  };

  const handleTimelineChange = (arrayName, clientKey, field, value) => {
    setAboutData((prev) => ({
      ...prev,
      [arrayName]: prev[arrayName].map((item) =>
        item.clientKey === clientKey ? { ...item, [field]: value } : item
      ),
    }));
  };

  const addTimelineItem = (arrayName, prefix) => {
    setAboutData((prev) => ({
      ...prev,
      [arrayName]: [
        ...prev[arrayName],
        {
          clientKey: makeKey(prefix, null),
          id: null,
          title: "",
          stage: "",
          description: "",
        },
      ],
    }));
  };

  const removeTimelineItem = (arrayName, clientKey) => {
    const target = aboutData[arrayName].find((item) => item.clientKey === clientKey);
    if (target?.id) {
      setDeletedIds((prev) => ({
        ...prev,
        [arrayName]: [...prev[arrayName], target.id],
      }));
    }
    setAboutData((prev) => ({
      ...prev,
      [arrayName]: prev[arrayName].filter((item) => item.clientKey !== clientKey),
    }));
  };

  const addSkillCategory = () => {
    setAboutData((prev) => ({
      ...prev,
      skills: [
        ...prev.skills,
        {
          clientKey: makeKey("cat", null),
          id: null,
          title: "",
          icons: [],
        },
      ],
    }));
  };

  const updateCategoryTitle = (catKey, title) => {
    setAboutData((prev) => ({
      ...prev,
      skills: prev.skills.map((cat) =>
        cat.clientKey === catKey ? { ...cat, title } : cat
      ),
    }));
  };

  const removeSkillCategory = (catKey) => {
    const cat = aboutData.skills.find((c) => c.clientKey === catKey);
    if (cat?.id) {
      setDeletedIds((prev) => ({
        ...prev,
        skillCategories: [...prev.skillCategories, cat.id],
      }));
    }
    setAboutData((prev) => ({
      ...prev,
      skills: prev.skills.filter((c) => c.clientKey !== catKey),
    }));
  };

  const addSkillToCategory = (catKey) => {
    setAboutData((prev) => ({
      ...prev,
      skills: prev.skills.map((cat) =>
        cat.clientKey === catKey
          ? {
              ...cat,
              icons: [
                ...cat.icons,
                {
                  clientKey: makeKey("skill", null),
                  id: null,
                  title: "",
                  icon: "FaReact",
                },
              ],
            }
          : cat
      ),
    }));
  };

  const updateSkillInCategory = (catKey, skillKey, field, value) => {
    setAboutData((prev) => ({
      ...prev,
      skills: prev.skills.map((cat) =>
        cat.clientKey === catKey
          ? {
              ...cat,
              icons: cat.icons.map((sk) =>
                sk.clientKey === skillKey ? { ...sk, [field]: value } : sk
              ),
            }
          : cat
      ),
    }));
  };

  const removeSkillFromCategory = (catKey, skillKey) => {
    const cat = aboutData.skills.find((c) => c.clientKey === catKey);
    const skill = cat?.icons.find((sk) => sk.clientKey === skillKey);
    if (skill?.id) {
      setDeletedIds((prev) => ({
        ...prev,
        skills: [...prev.skills, skill.id],
      }));
    }
    setAboutData((prev) => ({
      ...prev,
      skills: prev.skills.map((c) =>
        c.clientKey === catKey
          ? { ...c, icons: c.icons.filter((sk) => sk.clientKey !== skillKey) }
          : c
      ),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!originalData) return;
    setSaving(true);
    setMessage({ type: "", text: "" });

    const errors = [];
    const successes = [];

    try {
      // 1. Left bio & stats
      if (
        aboutData.title !== originalData.title ||
        aboutData.description !== originalData.description ||
        aboutData.yearsExperience !== originalData.yearsExperience ||
        aboutData.projectsCompleted !== originalData.projectsCompleted ||
        aboutData.techDebtReduced !== originalData.techDebtReduced
      ) {
        try {
          await adminService.updateAboutSection({
            title: aboutData.title.trim(),
            description: aboutData.description.trim(),
            yearsExperience: aboutData.yearsExperience.trim(),
            projectsCompleted: aboutData.projectsCompleted.trim(),
            techDebtReduced: aboutData.techDebtReduced.trim(),
          });
          successes.push("About bio & stats");
        } catch (err) {
          errors.push(`About bio: ${extractApiError(err)}`);
        }
      }

      // 2. Sync timeline sections by stable DB ID
      const syncTimeline = async (items, origItems, idsToDelete, addFn, updateFn, deleteFn, label) => {
        const origById = new Map(origItems.filter((x) => x.id).map((x) => [x.id, x]));

        for (const delId of idsToDelete) {
          try {
            await deleteFn(delId);
            successes.push(`${label} #${delId} deleted`);
          } catch (err) {
            errors.push(`Delete ${label} #${delId}: ${extractApiError(err)}`);
          }
        }

        for (const item of items) {
          if (!item.title.trim()) {
            errors.push(`${label} title cannot be blank`);
            continue;
          }
          const payload = {
            title: item.title.trim(),
            stage: item.stage.trim(),
            description: item.description.trim(),
          };

          if (!item.id) {
            try {
              await addFn(payload);
              successes.push(`${label} "${payload.title}" added`);
            } catch (err) {
              errors.push(`Add ${label} "${payload.title}": ${extractApiError(err)}`);
            }
          } else {
            const orig = origById.get(item.id);
            if (
              !orig ||
              orig.title !== item.title ||
              orig.stage !== item.stage ||
              orig.description !== item.description
            ) {
              try {
                await updateFn(item.id, payload);
                successes.push(`${label} "${payload.title}" updated`);
              } catch (err) {
                errors.push(`Update ${label} "${payload.title}": ${extractApiError(err)}`);
              }
            }
          }
        }
      };

      await syncTimeline(
        aboutData.experience,
        originalData.experience,
        deletedIds.experience,
        adminService.addExperience,
        adminService.updateExperience,
        adminService.deleteExperience,
        "Experience"
      );

      await syncTimeline(
        aboutData.awards,
        originalData.awards,
        deletedIds.awards,
        adminService.addAward,
        adminService.updateAward,
        adminService.deleteAward,
        "Award"
      );

      await syncTimeline(
        aboutData.certifications,
        originalData.certifications,
        deletedIds.certifications,
        adminService.addCertification,
        adminService.updateCertification,
        adminService.deleteCertification,
        "Certification"
      );

      // 3. Delete removed individual skills first (skip any belonging to a deleted category)
      const deletedCategorySet = new Set(deletedIds.skillCategories);
      for (const skillId of deletedIds.skills) {
        const belongedToDeletedCategory = originalData.skills.some(
          (cat) => deletedCategorySet.has(cat.id) && cat.icons.some((sk) => sk.id === skillId)
        );
        if (belongedToDeletedCategory) continue;
        try {
          await adminService.deleteSkill(skillId);
          successes.push(`Skill #${skillId} deleted`);
        } catch (err) {
          errors.push(`Delete skill #${skillId}: ${extractApiError(err)}`);
        }
      }

      // 4. Delete removed skill categories
      for (const catId of deletedIds.skillCategories) {
        try {
          await adminService.deleteSkillCategory(catId);
          successes.push(`Skill category #${catId} deleted`);
        } catch (err) {
          errors.push(`Delete category #${catId}: ${extractApiError(err)}`);
        }
      }

      // 5. Upsert skill categories and inner skills by DB ID
      const origCatById = new Map(originalData.skills.filter((c) => c.id).map((c) => [c.id, c]));
      for (const cat of aboutData.skills) {
        if (!cat.title.trim()) {
          errors.push("Skill category name cannot be blank");
          continue;
        }

        let categoryId = cat.id;
        if (!categoryId) {
          try {
            const created = await adminService.addSkillCategory({
              categoryName: cat.title.trim(),
            });
            categoryId = created.id;
            successes.push(`Category "${cat.title}" added`);
          } catch (err) {
            errors.push(`Add category "${cat.title}": ${extractApiError(err)}`);
            continue;
          }
        } else {
          const origCat = origCatById.get(categoryId);
          if (!origCat || origCat.title !== cat.title) {
            try {
              await adminService.updateSkillCategory(categoryId, {
                categoryName: cat.title.trim(),
              });
              successes.push(`Category "${cat.title}" updated`);
            } catch (err) {
              errors.push(`Update category "${cat.title}": ${extractApiError(err)}`);
            }
          }
        }

        const origSkillsById = new Map(
          (origCatById.get(categoryId)?.icons || []).filter((s) => s.id).map((s) => [s.id, s])
        );

        for (const sk of cat.icons || []) {
          if (!sk.title.trim() || !sk.icon.trim()) {
            errors.push(`Skill inside "${cat.title}" needs both a name and icon`);
            continue;
          }
          const payload = {
            skillName: sk.title.trim(),
            iconName: sk.icon.trim(),
          };
          if (!sk.id) {
            try {
              await adminService.addSkill(categoryId, payload);
              successes.push(`Skill "${payload.skillName}" added`);
            } catch (err) {
              errors.push(`Add skill "${payload.skillName}": ${extractApiError(err)}`);
            }
          } else {
            const origSk = origSkillsById.get(sk.id);
            if (!origSk || origSk.title !== sk.title || origSk.icon !== sk.icon) {
              try {
                await adminService.updateSkill(sk.id, payload);
                successes.push(`Skill "${payload.skillName}" updated`);
              } catch (err) {
                errors.push(`Update skill "${payload.skillName}": ${extractApiError(err)}`);
              }
            }
          }
        }
      }

      if (errors.length === 0) {
        setMessage({ type: "success", text: "About section saved successfully!" });
        await loadAboutData();
      } else {
        setMessage({
          type: "error",
          text: `${errors.length} issue(s): ${errors.join(" | ")}`,
        });
        if (successes.length > 0) {
          await loadAboutData();
        }
      }
    } catch (err) {
      setMessage({
        type: "error",
        text: extractApiError(err, "Failed to save about section."),
      });
    } finally {
      setSaving(false);
    }
  };

  if (authLoading || !isAuthenticated || loading) {
    return (
      <div className="min-h-[calc(100vh-88px)] flex items-center justify-center">
        <div className="text-muted text-sm font-medium">Loading about data...</div>
      </div>
    );
  }

  const renderTimelineTab = (arrayName, prefix, singularLabel, stagePlaceholder) => {
    const items = aboutData[arrayName];
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-ink font-semibold text-lg">
            {singularLabel} Entries ({items.length})
          </h2>
          <button
            type="button"
            onClick={() => addTimelineItem(arrayName, prefix)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/15 border border-accent/40 text-accent hover:bg-accent hover:text-accent-ink text-xs font-semibold transition-colors cursor-pointer"
          >
            <FaPlus />
            <span>Add {singularLabel}</span>
          </button>
        </div>

        {items.length === 0 ? (
          <div className="rounded-xl bg-primary/50 border border-line/10 p-6 text-center text-muted text-sm">
            No {singularLabel.toLowerCase()} entries yet.
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((item, idx) => {
              const titleId = `${prefix}-title-${idx}`;
              const stageId = `${prefix}-stage-${idx}`;
              const descId = `${prefix}-desc-${idx}`;
              return (
                <div
                  key={item.clientKey}
                  className="bg-primary/60 border border-line/10 rounded-xl p-4 sm:p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-accent">
                      {item.id ? `${singularLabel} #${idx + 1}` : `New ${singularLabel}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeTimelineItem(arrayName, item.clientKey)}
                      aria-label={`Remove ${item.title || singularLabel}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/15 transition-colors cursor-pointer"
                    >
                      <FaTrash />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={titleId} className="text-xs font-medium text-ink/85">
                        Title <span className="text-accent">*</span>
                      </label>
                      <input
                        id={titleId}
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          handleTimelineChange(arrayName, item.clientKey, "title", e.target.value)
                        }
                        maxLength={255}
                        className="input !h-[44px] text-sm"
                        placeholder={`${singularLabel} title`}
                        required
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label htmlFor={stageId} className="text-xs font-medium text-ink/85">
                        Period / Organization
                      </label>
                      <input
                        id={stageId}
                        type="text"
                        value={item.stage}
                        onChange={(e) =>
                          handleTimelineChange(arrayName, item.clientKey, "stage", e.target.value)
                        }
                        maxLength={100}
                        className="input !h-[44px] text-sm"
                        placeholder={stagePlaceholder}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label htmlFor={descId} className="text-xs font-medium text-ink/85">
                      Description
                    </label>
                    <textarea
                      id={descId}
                      value={item.description}
                      onChange={(e) =>
                        handleTimelineChange(
                          arrayName,
                          item.clientKey,
                          "description",
                          e.target.value
                        )
                      }
                      rows={3}
                      maxLength={2000}
                      className="textarea !h-auto text-sm"
                      placeholder={`Describe this ${singularLabel.toLowerCase()}...`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  return (
    <AdminLayout
      pageTitle="About Management"
      headingAccent="About"
      headingRest="Management"
      subtitle="Manage your About headline, story, experience stats, technical skills, awards, and education/certifications."
      backHref="/adminKottaram"
      previewHref="/about"
      previewLabel="Preview About Page"
      hasUnsavedChanges={hasChanges}
      message={message}
    >
      {/* Focused Sub-Tabs */}
      <div
        role="tablist"
        aria-label="About management sections"
        className="flex flex-wrap gap-2 mb-6"
      >
        {ABOUT_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                active
                  ? "bg-accent text-accent-ink border-accent font-semibold"
                  : "bg-secondary text-ink border-line/15 hover:border-accent/60 hover:text-accent"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <form
        onSubmit={handleSave}
        className="bg-secondary/85 backdrop-blur-md border border-line/15 rounded-2xl p-6 sm:p-8 shadow-lg text-left space-y-6"
      >
        {activeTab === "bio" && (
          <div className="space-y-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="about-title" className="text-ink/90 text-sm font-medium">
                About Headline <span className="text-accent">*</span>
              </label>
              <input
                id="about-title"
                name="title"
                type="text"
                value={aboutData.title}
                onChange={handleInputChange}
                maxLength={255}
                className="input"
                placeholder="Robust architecture drives scalable systems."
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="about-description" className="text-ink/90 text-sm font-medium">
                  Bio Description <span className="text-accent">*</span>
                </label>
                <span className="text-xs text-muted">
                  {(aboutData.description || "").length}/2000 characters
                </span>
              </div>
              <textarea
                id="about-description"
                name="description"
                value={aboutData.description}
                onChange={handleInputChange}
                rows={4}
                maxLength={2000}
                className="textarea !h-auto"
                placeholder="Tell your engineering story..."
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex flex-col gap-2">
                <label htmlFor="yearsExperience" className="text-ink/90 text-sm font-medium">
                  Years of Experience
                </label>
                <input
                  id="yearsExperience"
                  name="yearsExperience"
                  type="text"
                  value={aboutData.yearsExperience}
                  onChange={handleInputChange}
                  maxLength={20}
                  className="input"
                  placeholder="e.g., 3+"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="projectsCompleted" className="text-ink/90 text-sm font-medium">
                  Projects Completed
                </label>
                <input
                  id="projectsCompleted"
                  name="projectsCompleted"
                  type="text"
                  value={aboutData.projectsCompleted}
                  onChange={handleInputChange}
                  maxLength={20}
                  className="input"
                  placeholder="e.g., 11+"
                />
              </div>
              <div className="flex flex-col gap-2">
                <label htmlFor="techDebtReduced" className="text-ink/90 text-sm font-medium">
                  Tech Debt Reduced
                </label>
                <input
                  id="techDebtReduced"
                  name="techDebtReduced"
                  type="text"
                  value={aboutData.techDebtReduced}
                  onChange={handleInputChange}
                  maxLength={20}
                  className="input"
                  placeholder="e.g., 40%"
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === "skills" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-ink font-semibold text-lg">
                Skill Categories ({aboutData.skills.length})
              </h2>
              <button
                type="button"
                onClick={addSkillCategory}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-accent/15 border border-accent/40 text-accent hover:bg-accent hover:text-accent-ink text-xs font-semibold transition-colors cursor-pointer"
              >
                <FaPlus />
                <span>Add Category</span>
              </button>
            </div>

            {aboutData.skills.map((category, catIdx) => {
              const catInputId = `skill-cat-${catIdx}`;
              return (
                <div
                  key={category.clientKey}
                  className="bg-primary/60 border border-line/10 rounded-xl p-4 sm:p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-end gap-3">
                    <div className="flex-1 min-w-[200px] flex flex-col gap-1.5">
                      <label htmlFor={catInputId} className="text-xs font-medium text-ink/85">
                        Category Title <span className="text-accent">*</span>
                      </label>
                      <input
                        id={catInputId}
                        type="text"
                        value={category.title}
                        onChange={(e) => updateCategoryTitle(category.clientKey, e.target.value)}
                        maxLength={100}
                        className="input !h-[44px] text-sm font-medium"
                        placeholder="e.g., Backend & APIs"
                        required
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => addSkillToCategory(category.clientKey)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-accent/15 border border-accent/35 text-accent hover:bg-accent hover:text-accent-ink text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <FaPlus />
                      <span>Add Skill</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeSkillCategory(category.clientKey)}
                      aria-label={`Remove category ${category.title}`}
                      className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-500/15 transition-colors cursor-pointer"
                    >
                      <FaTrash />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div className="space-y-2.5 pl-3 border-l-2 border-accent/30">
                    {category.icons.length === 0 ? (
                      <p className="text-xs text-muted">No skills in this category yet.</p>
                    ) : (
                      category.icons.map((skill, skIdx) => {
                        const nameId = `skill-name-${catIdx}-${skIdx}`;
                        const iconId = `skill-icon-${catIdx}-${skIdx}`;
                        const PreviewIcon = SKILL_ICON_MAP[skill.icon];
                        const isKnownIcon = Boolean(PreviewIcon);
                        return (
                          <div
                            key={skill.clientKey}
                            className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                          >
                            <div className="sm:col-span-5 flex flex-col gap-1">
                              <label htmlFor={nameId} className="sr-only">
                                Skill Name
                              </label>
                              <input
                                id={nameId}
                                type="text"
                                value={skill.title}
                                onChange={(e) =>
                                  updateSkillInCategory(
                                    category.clientKey,
                                    skill.clientKey,
                                    "title",
                                    e.target.value
                                  )
                                }
                                maxLength={100}
                                className="input !h-[40px] text-xs"
                                placeholder="Skill Name (e.g., Spring Boot)"
                                required
                              />
                            </div>

                            <div className="sm:col-span-6 flex items-center gap-2">
                              <div className="w-9 h-9 rounded-lg bg-secondary border border-line/15 flex items-center justify-center text-accent shrink-0">
                                {PreviewIcon ? <PreviewIcon className="text-lg" /> : "?"}
                              </div>
                              <label htmlFor={iconId} className="sr-only">
                                Skill Icon
                              </label>
                              <select
                                id={iconId}
                                value={skill.icon}
                                onChange={(e) =>
                                  updateSkillInCategory(
                                    category.clientKey,
                                    skill.clientKey,
                                    "icon",
                                    e.target.value
                                  )
                                }
                                className="input !h-[40px] text-xs"
                              >
                                {!isKnownIcon && skill.icon && (
                                  <option value={skill.icon}>{skill.icon} (Custom)</option>
                                )}
                                {SKILL_ICON_LIST.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label} ({opt.value})
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="sm:col-span-1 flex justify-end">
                              <button
                                type="button"
                                onClick={() =>
                                  removeSkillFromCategory(category.clientKey, skill.clientKey)
                                }
                                aria-label={`Remove skill ${skill.title}`}
                                className="p-2 rounded-lg text-red-600 dark:text-red-400 hover:bg-red-500/15 transition-colors cursor-pointer"
                              >
                                <FaTrash className="text-xs" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "experience" &&
          renderTimelineTab(
            "experience",
            "exp",
            "Experience",
            "Period (e.g., July 2023 - Present)"
          )}

        {activeTab === "awards" &&
          renderTimelineTab("awards", "awd", "Award", "Year/Date (e.g., 2022 - 2023)")}

        {activeTab === "certifications" &&
          renderTimelineTab(
            "certifications",
            "cert",
            "Education / Certification",
            "Institution / Provider"
          )}

        {/* Sticky Save Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-line/10">
          <div className="text-xs font-medium">
            {hasChanges ? (
              <span className="text-accent">You have unsaved changes across tabs</span>
            ) : (
              <span className="text-muted">All changes saved</span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {hasChanges && (
              <button
                type="button"
                onClick={loadAboutData}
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
    </AdminLayout>
  );
};

export default AdminAbout;
