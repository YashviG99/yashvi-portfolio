import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./PortfolioEditor.css";

const initialForm = {
  name: "Yashvi Gheewala",
  role: "Software Developer",
  tagline: "Building digital experiences with logic, creativity & purpose.",
  about:
    "I'm an Information Technology undergraduate who enjoys transforming ideas into practical software solutions.",
  email: "yashvi.gheewala@gmail.com",
  location: "Pune, India",
  github: "https://github.com/YashviG99",
  linkedin: "https://www.linkedin.com/in/yashvi-gheewala-733410332",
  resume_url: "",
};

export default function PortfolioEditor() {
  const [form, setForm] = useState(initialForm);

  const [draftId, setDraftId] = useState(null);
  const [hasDraft, setHasDraft] = useState(false);
  const [published, setPublished] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  // Verify that the current user is an authorized admin.
  const verifyAdmin = async () => {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new Error("Your session has expired. Please log in again.");
    }

    const { data: admin, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminError || !admin) {
      throw new Error("You are not authorized to edit this portfolio.");
    }

    return user;
  };

  // Load the draft first, then the published profile.
  const loadProfile = async () => {
    setLoading(true);
    setMessage("");

    try {
      await verifyAdmin();

      const [draftResult, publishedResult] = await Promise.all([
        supabase
          .from("profile_drafts")
          .select("*")
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle(),

        supabase
          .from("profiles")
          .select("*")
          .eq("is_published", true)
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);

      if (draftResult.error) throw draftResult.error;
      if (publishedResult.error) throw publishedResult.error;

      const draft = draftResult.data;
      const liveProfile = publishedResult.data;

      setPublished(Boolean(liveProfile));

      if (draft) {
        setDraftId(draft.id);
        setHasDraft(true);
        setForm({
          name: draft.name || "",
          role: draft.role || "",
          tagline: draft.tagline || "",
          about: draft.about || "",
          email: draft.email || "",
          location: draft.location || "",
          github: draft.github || "",
          linkedin: draft.linkedin || "",
          resume_url: draft.resume_url || "",
        });
      } else if (liveProfile) {
        setDraftId(null);
        setHasDraft(false);
        setForm({
          name: liveProfile.name || "",
          role: liveProfile.role || "",
          tagline: liveProfile.tagline || "",
          about: liveProfile.about || "",
          email: liveProfile.email || "",
          location: liveProfile.location || "",
          github: liveProfile.github || "",
          linkedin: liveProfile.linkedin || "",
          resume_url: liveProfile.resume_url || "",
        });
      }
    } catch (error) {
      setMessage(error.message || "Unable to load portfolio content.");

      if (
        error.message.includes("session has expired") ||
        error.message.includes("not authorized")
      ) {
        await supabase.auth.signOut();
        window.location.replace("/admin");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Save only to profile_drafts.
  const saveDraft = async () => {
    setSaving(true);
    setMessage("");

    try {
      await verifyAdmin();

      if (!form.name.trim()) {
        throw new Error("Name is required.");
      }

      const payload = {
        ...form,
        is_published: false,
        updated_at: new Date().toISOString(),
      };

      let result;

      if (draftId) {
        result = await supabase
          .from("profile_drafts")
          .update(payload)
          .eq("id", draftId)
          .select()
          .single();
      } else {
        result = await supabase
          .from("profile_drafts")
          .insert(payload)
          .select()
          .single();
      }

      if (result.error) throw result.error;

      setDraftId(result.data.id);
      setHasDraft(true);

      setMessage(
        "Draft saved successfully! Your published website has not changed."
      );
    } catch (error) {
      setMessage(error.message || "Unable to save draft.");
    } finally {
      setSaving(false);
    }
  };

  // Publish changes to the live profiles table.
  const publishProfile = async () => {
    setSaving(true);
    setMessage("");

    try {
      await verifyAdmin();

      if (!form.name.trim()) {
        throw new Error("Name is required.");
      }

      const payload = {
        ...form,
        is_published: true,
        updated_at: new Date().toISOString(),
      };

      // Find the existing live profile.
      const { data: existingProfile, error: fetchError } =
        await supabase
          .from("profiles")
          .select("id")
          .eq("is_published", true)
          .order("updated_at", { ascending: false })
          .limit(1)
          .maybeSingle();

      if (fetchError) throw fetchError;

      let result;

      if (existingProfile) {
        // Update the existing published profile.
        result = await supabase
          .from("profiles")
          .update(payload)
          .eq("id", existingProfile.id)
          .select()
          .single();
      } else {
        // Create a published profile if none exists.
        result = await supabase
          .from("profiles")
          .insert(payload)
          .select()
          .single();
      }

      if (result.error) throw result.error;

      // Remove the saved draft only after publishing succeeds.
      if (draftId) {
        const { error: deleteError } = await supabase
          .from("profile_drafts")
          .delete()
          .eq("id", draftId);

        if (deleteError) {
          throw new Error(
            "Your profile was published, but the old draft could not be removed. " +
              deleteError.message
          );
        }
      }

      setDraftId(null);
      setHasDraft(false);
      setPublished(true);

      setMessage("Your portfolio has been published successfully!");
    } catch (error) {
      setMessage(error.message || "Unable to publish changes.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="editor-loading">
        Loading portfolio editor...
      </div>
    );
  }

  return (
    <div className="portfolio-editor">
      <header className="editor-header">
        <div>
          <span className="editor-eyebrow">
            PORTFOLIO MANAGEMENT
          </span>

          <h1>Portfolio Content</h1>

          <p>
            Update your personal information and public profile.
          </p>
        </div>

        <a href="/admin/dashboard" className="editor-back">
          ← Dashboard
        </a>
      </header>

      <div className="editor-status">
        <span className={hasDraft ? "status-draft" : "status-published"}>
          {hasDraft
            ? "● Draft saved — live site unchanged"
            : published
              ? "● Published"
              : "● Not published"}
        </span>

        <a href="/" target="_blank" rel="noreferrer">
          View Portfolio ↗
        </a>
      </div>

      <form
        className="editor-form"
        onSubmit={(e) => e.preventDefault()}
      >
        <section className="editor-panel">
          <h2>Personal Information</h2>

          <p>
            Basic details displayed on your portfolio.
          </p>

          <div className="editor-grid">
            <div className="editor-field">
              <label>Full Name</label>

              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="editor-field">
              <label>Professional Role</label>

              <input
                name="role"
                value={form.role}
                onChange={handleChange}
              />
            </div>

            <div className="editor-field full-width">
              <label>Hero Tagline</label>

              <textarea
                name="tagline"
                value={form.tagline}
                onChange={handleChange}
                rows="2"
              />
            </div>

            <div className="editor-field full-width">
              <label>About Me</label>

              <textarea
                name="about"
                value={form.about}
                onChange={handleChange}
                rows="5"
              />
            </div>
          </div>
        </section>

        <section className="editor-panel">
          <h2>Contact Information</h2>

          <p>
            Keep your contact details and social links updated.
          </p>

          <div className="editor-grid">
            <div className="editor-field">
              <label>Email</label>

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
              />
            </div>

            <div className="editor-field">
              <label>Location</label>

              <input
                name="location"
                value={form.location}
                onChange={handleChange}
              />
            </div>

            <div className="editor-field full-width">
              <label>GitHub URL</label>

              <input
                type="url"
                name="github"
                value={form.github}
                onChange={handleChange}
              />
            </div>

            <div className="editor-field full-width">
              <label>LinkedIn URL</label>

              <input
                type="url"
                name="linkedin"
                value={form.linkedin}
                onChange={handleChange}
              />
            </div>

            <div className="editor-field full-width">
              <label>Resume URL</label>

              <input
                type="url"
                name="resume_url"
                value={form.resume_url}
                onChange={handleChange}
                placeholder="Paste your public resume URL"
              />
            </div>
          </div>
        </section>

        {message && (
          <div className="editor-message" role="status">
            {message}
          </div>
        )}

        <div className="editor-actions">
          <button
            type="button"
            className="save-draft"
            disabled={saving}
            onClick={saveDraft}
          >
            {saving ? "Saving..." : "Save Draft"}
          </button>

          <button
            type="button"
            className="publish-button"
            disabled={saving}
            onClick={publishProfile}
          >
            {saving ? "Publishing..." : "Publish Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}