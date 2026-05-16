"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import API from "../../utils/api";

export default function EditProfile() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [form, setForm] = useState({
    experience: "",
    skills: "",
    languages: "",
    pricePerMinute: "",
    bio: "",
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await API.get("/astrologer/my-profile");
      const p = res.data.profile;
      setForm({
        experience: p.experience,
        skills: p.skills.join(", "),
        languages: p.languages.join(", "),
        pricePerMinute: p.pricePerMinute,
        bio: p.bio,
      });
    } catch (err) {
      console.log("No profile yet, setting up new one.");
    } finally {
      setFetching(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const payload = {
      ...form,
      experience: Number(form.experience),
      pricePerMinute: Number(form.pricePerMinute),
      skills: form.skills.split(",").map(s => s.trim()).filter(s => s),
      languages: form.languages.split(",").map(l => l.trim()).filter(l => l),
    };

    try {
      await API.post("/astrologer/profile", payload);
      alert("Profile updated successfully!");
      router.push("/dashboard");
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="container">Loading...</div>;

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'radial-gradient(circle at top left, #1e293b, #0f172a)',
      padding: '4rem 2rem'
    }}>
      <div className="container" style={{ maxWidth: '600px' }}>
        <div style={{ 
          background: 'var(--bg-card)', 
          borderRadius: '1.5rem', 
          padding: '2.5rem', 
          border: '1px solid var(--border)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
        }}>
          <header style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
            <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Astrologer Profile</h1>
            <p style={{ color: 'var(--text-muted)' }}>Showcase your expertise to users</p>
          </header>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Years of Experience</label>
              <input
                type="number"
                className="chat-input"
                style={{ width: '100%' }}
                value={form.experience}
                placeholder="e.g. 5"
                required
                onChange={(e) => setForm({ ...form, experience: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Price per Minute (₹)</label>
              <input
                type="number"
                className="chat-input"
                style={{ width: '100%' }}
                value={form.pricePerMinute}
                placeholder="e.g. 20"
                required
                onChange={(e) => setForm({ ...form, pricePerMinute: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Skills (comma separated)</label>
              <input
                className="chat-input"
                style={{ width: '100%' }}
                value={form.skills}
                placeholder="Vedic, Palmistry, Tarot..."
                required
                onChange={(e) => setForm({ ...form, skills: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Languages (comma separated)</label>
              <input
                className="chat-input"
                style={{ width: '100%' }}
                value={form.languages}
                placeholder="English, Hindi, Bengali..."
                required
                onChange={(e) => setForm({ ...form, languages: e.target.value })}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>Short Bio</label>
              <textarea
                className="chat-input"
                style={{ width: '100%', height: '120px', padding: '1rem', resize: 'none' }}
                value={form.bio}
                placeholder="Tell users about your journey and how you can help them..."
                required
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
              />
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <button 
                type="button" 
                onClick={() => router.back()}
                style={{ flex: 1, padding: '1rem', borderRadius: '1rem', background: 'none', border: '1px solid var(--border)', color: 'var(--text-main)', cursor: 'pointer' }}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn-send" 
                disabled={loading}
                style={{ flex: 2, height: '3.5rem', fontSize: '1rem' }}
              >
                {loading ? "Saving Changes..." : "Save Profile"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
