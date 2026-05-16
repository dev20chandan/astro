"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import API from "../../utils/api";
import Cookies from "js-cookie";

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const userStr = Cookies.get("user");
    if (!userStr) {
      router.push("/login");
      return;
    }

    const user = JSON.parse(userStr);
    if (user.role !== "admin") {
      alert("Access Denied: Admin only.");
      router.push("/dashboard");
      return;
    }

    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await API.get("/admin/users");
      setUsers(res.data.data);
    } catch (err) {
      console.error("Failed to fetch users:", err);
      alert("Error fetching users. Make sure you are an admin.");
    } finally {
      setLoading(false);
    }
  };

  const toggleBlock = async (userId, currentlyBlocked) => {
    const action = currentlyBlocked ? "unblock" : "block";
    if (!confirm(`Are you sure you want to ${action} this user?`)) return;

    try {
      await API.patch(`/admin/${action}/${userId}`);
      fetchUsers();
    } catch (err) {
      alert(err.response?.data?.message || `Failed to ${action} user.`);
    }
  };

  if (loading) return <div className="container">Loading users...</div>;

  return (
    <div className="container">
      <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>Admin Management</h1>
          <p style={{ color: 'var(--text-muted)' }}>Control users and astrologers access</p>
        </div>
        <button 
          onClick={() => router.push('/dashboard')}
          style={{ background: 'none', border: '1px solid var(--border)', color: 'white', padding: '0.75rem 1.5rem', borderRadius: '0.75rem', cursor: 'pointer' }}
        >
          Back to Dashboard
        </button>
      </header>

      <div style={{ background: 'var(--bg-card)', borderRadius: '1.5rem', border: '1px solid var(--border)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>
              <th style={{ padding: '1.25rem' }}>Name</th>
              <th style={{ padding: '1.25rem' }}>Email</th>
              <th style={{ padding: '1.25rem' }}>Role</th>
              <th style={{ padding: '1.25rem' }}>Status</th>
              <th style={{ padding: '1.25rem' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id} style={{ borderBottom: '1px solid var(--border)', transition: 'background 0.2s' }}>
                <td style={{ padding: '1.25rem', fontWeight: 'bold' }}>{user.name}</td>
                <td style={{ padding: '1.25rem', color: 'var(--text-muted)' }}>{user.email}</td>
                <td style={{ padding: '1.25rem' }}>
                  <span style={{ 
                    padding: '0.2rem 0.6rem', 
                    borderRadius: '0.5rem', 
                    fontSize: '0.75rem', 
                    fontWeight: 'bold',
                    background: user.role === 'admin' ? 'var(--danger)' : (user.role === 'astrologer' ? 'var(--primary)' : 'var(--border)')
                  }}>
                    {user.role}
                  </span>
                </td>
                <td style={{ padding: '1.25rem' }}>
                  {user.isBlocked ? (
                    <span style={{ color: 'var(--danger)', fontSize: '0.85rem', fontWeight: 'bold' }}>● BLOCKED</span>
                  ) : (
                    <span style={{ color: 'var(--success)', fontSize: '0.85rem', fontWeight: 'bold' }}>● ACTIVE</span>
                  )}
                </td>
                <td style={{ padding: '1.25rem' }}>
                  {user.role !== 'admin' && (
                    <button
                      onClick={() => toggleBlock(user._id, user.isBlocked)}
                      style={{
                        padding: '0.5rem 1rem',
                        borderRadius: '0.5rem',
                        border: 'none',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        background: user.isBlocked ? 'var(--success)' : 'var(--danger)',
                        color: 'white',
                        width: '100px'
                      }}
                    >
                      {user.isBlocked ? "Unblock" : "Block"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
