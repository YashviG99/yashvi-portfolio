import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./ContentManager.css";

const modules = [
  { id: "overview", label: "Overview", icon: "⌂" },
  { id: "hero", label: "Hero Section", icon: "✦" },
  { id: "about", label: "About Me", icon: "◉" },
  { id: "skills", label: "Skills", icon: "⚡" },
  { id: "projects", label: "Projects", icon: "▣" },
  { id: "experience", label: "Experience", icon: "◷" },
  { id: "contact", label: "Contact", icon: "✉" },
  { id: "footer", label: "Footer", icon: "⌄" },
  { id: "appearance", label: "Appearance", icon: "◐" },
  { id: "sections", label: "Sections", icon: "☷" },
];

export default function ContentManager() {
  const [activeModule, setActiveModule] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [content, setContent] = useState({});
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadContent();
  }, []);

  const loadContent = async () => {
    setLoading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.replace("/admin");
        return;
      }

      const { data: admin, error: adminError } = await supabase
        .from("admin_users")
        .select("user_id")
        .eq("user_id", user.id)
        .maybeSingle();

      if (adminError || !admin) {
        await supabase.auth.signOut();
        window.location.replace("/admin");
        return;
      }

      const { data, error } = await supabase
        .from("portfolio_content")
        .select("*")
        .eq("status", "draft")
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setContent(data.content || {});
      }
    } catch (error) {
      setMessage(error.message || "Unable to load content.");
    } finally {
      setLoading(false);
    }
  };

  const updateContent = (section, value) => {
    setContent((previous) => ({
      ...previous,
      [section]: value,
    }));
  };

  const saveDraft = async () => {
    setSaving(true);
    setMessage("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("Please log in again.");
      }

      const { data: existing, error: fetchError } = await supabase
        .from("portfolio_content")
        .select("id")
        .eq("status", "draft")
        .maybeSingle();

      if (fetchError) throw fetchError;

      const payload = {
        content,
        status: "draft",
        updated_at: new Date().toISOString(),
        updated_by: user.id,
      };

      let result;

      if (existing) {
        result = await supabase
          .from("portfolio_content")
          .update(payload)
          .eq("id", existing.id);
      } else {
        result = await supabase
          .from("portfolio_content")
          .insert(payload);
      }

      if (result.error) throw result.error;

      setMessage("Content draft saved successfully!");
    } catch (error) {
      setMessage(error.message || "Unable to save draft.");
    } finally {
      setSaving(false);
    }
  };

  const publishContent = async () => {
  setSaving(true);
  setMessage("");

  try {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      throw new Error("Please log in again.");
    }

    // Confirm admin authorization.
    const { data: admin, error: adminError } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (adminError || !admin) {
      throw new Error("Administrator access required.");
    }

    // Publish the saved draft atomically.
    const { error } = await supabase.rpc(
      "publish_portfolio_content"
    );

    if (error) throw error;

    setMessage("Your website content has been published successfully!");
  } catch (error) {
    setMessage(error.message || "Unable to publish content.");
  } finally {
    setSaving(false);
  }
};

  if (loading) {
    return <div className="editor-loading">Loading Content Manager...</div>;
  }

  return (
    <div className="content-manager">
      <aside className="content-sidebar">
        <div className="content-brand">
          <span>Y.</span>
          <div>
            <strong>Portfolio Studio</strong>
            <small>Website Manager</small>
          </div>
        </div>

        <nav className="content-navigation">
          {modules.map((module) => (
            <button
              key={module.id}
              className={
                activeModule === module.id ? "active" : ""
              }
              onClick={() => setActiveModule(module.id)}
            >
              <span>{module.icon}</span>
              {module.label}
            </button>
          ))}
        </nav>

        <button
          className="content-back"
          onClick={() => {
            window.location.href = "/admin/dashboard";
          }}
        >
          ← Back to Dashboard
        </button>
      </aside>

      <main className="content-workspace">
        <header className="content-topbar">
          <div>
            <span>WEBSITE CONTENT</span>
            <h1>
              {modules.find((item) => item.id === activeModule)?.label}
            </h1>
          </div>

          <div className="content-top-actions">
            <a href="/" target="_blank" rel="noreferrer">
              Preview Website ↗
            </a>

            <button onClick={saveDraft} disabled={saving}>
              {saving ? "Saving..." : "Save Draft"}
            </button>

            <button
              onClick={publishContent}
             disabled={saving}
             className="publish-content-button"
            >
             {saving ? "Publishing..." : "Publish Website"}
            </button>
          </div>
        </header>

        {message && (
          <div className="editor-message" role="status">
            {message}
          </div>
        )}

        <section className="content-panel">
          {activeModule === "overview" && (
            <div>
              <h2>Welcome to Portfolio Studio</h2>
              <p>
                Manage your website content, projects, skills,
                appearance and sections from one place.
              </p>
              <p>Choose a module from the sidebar to begin.</p>
            </div>
          )}

          {activeModule === "hero" && (
  <div>
    <h2>Hero Section Editor</h2>
    <p>Customize the first section visitors see on your website.</p>

    <label>Introduction</label>
    <input
      value={content.hero?.intro || ""}
      onChange={(e) =>
        updateContent("hero", {
          ...content.hero,
          intro: e.target.value,
        })
      }
      placeholder="Hello, I'm Yashvi 👋"
    />

    <label>Main Heading</label>
    <textarea
      rows="3"
      value={content.hero?.heading || ""}
      onChange={(e) =>
        updateContent("hero", {
          ...content.hero,
          heading: e.target.value,
        })
      }
      placeholder="I turn ideas into meaningful digital solutions."
    />

    <label>Subtitle</label>
    <textarea
      rows="3"
      value={content.hero?.subtitle || ""}
      onChange={(e) =>
        updateContent("hero", {
          ...content.hero,
          subtitle: e.target.value,
        })
      }
      placeholder="Describe yourself and your work."
    />

    <label>Availability Text</label>
    <input
      value={content.hero?.availability || ""}
      onChange={(e) =>
        updateContent("hero", {
          ...content.hero,
          availability: e.target.value,
        })
      }
      placeholder="OPEN TO OPPORTUNITIES"
    />

    <label>Primary Button Text</label>
    <input
      value={content.hero?.primaryButton || ""}
      onChange={(e) =>
        updateContent("hero", {
          ...content.hero,
          primaryButton: e.target.value,
        })
      }
      placeholder="Explore my work"
    />

    <label>Secondary Button Text</label>
    <input
      value={content.hero?.secondaryButton || ""}
      onChange={(e) =>
        updateContent("hero", {
          ...content.hero,
          secondaryButton: e.target.value,
        })
      }
      placeholder="Let's connect"
    />
  </div>
)}

          {activeModule !== "overview" && activeModule !== "hero" && (
            <div>
              <h2>
                {modules.find((item) => item.id === activeModule)?.label}
              </h2>
              <p>
                This editor module will be implemented next.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}