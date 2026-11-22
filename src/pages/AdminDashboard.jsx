import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import "./Admin.css";

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const verifyAdmin = async () => {
      const { data: { user }, error } =
        await supabase.auth.getUser();

      if (error || !user) {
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

      setUser(user);
      setChecking(false);
    };

    verifyAdmin();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.replace("/admin");
  };

  if (checking) {
    return <div className="admin-loading">Verifying access...</div>;
  }

  return (
    <div className="admin-dashboard">
      <aside className="admin-sidebar">
        <h2>Yashvi<span>.</span></h2>

        <p className="sidebar-label">WORKSPACE</p>

        <a href="/admin/dashboard" className="active">
          Dashboard
        </a>

        <a href="/">View Portfolio</a>

        <button onClick={handleLogout}>
          Logout
        </button>
      </aside>

      <main className="admin-main">
        <div className="admin-topbar">
          <span>PRIVATE ADMIN PANEL</span>
          <span>{user.email}</span>
        </div>

        <div className="admin-welcome">
          <span>YOUR WORKSPACE</span>
          <h1>Welcome back, Yashvi! 👋</h1>
          <p>Manage your portfolio from one place.</p>
        </div>

        <div className="admin-dashboard-grid">
          <div className="admin-widget">
            <a href="/admin/portfolio" className="admin-widget">
              <h3>✏️ Portfolio Content</h3>
              <p>Edit your name, introduction, biography and contact information.</p>
              <span>Open Editor →</span>
            </a>
          </div>

          <div className="admin-widget">
            <h3>Projects</h3>
            <p>Add, edit and organize your projects.</p>
            <span>Coming next</span>
          </div>

          <div className="admin-widget">
            <h3>Media Library</h3>
            <p>Manage your photos, documents and resume.</p>
            <span>Coming next</span>
          </div>

          <div className="admin-widget">
            <h3>Appearance</h3>
            <p>Customize your website's themes and layouts.</p>
            <span>Coming next</span>
          </div>
        </div>
      </main>
    </div>
  );
}