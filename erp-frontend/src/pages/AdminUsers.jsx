import { useEffect, useState } from "react";
import { supabase } from "../config/supabaseClient";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../layouts/DashBoardLayout";
import "../css/AdminUsers.css";

export default function AdminUsers() {
  const navigate = useNavigate();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from("profiles")
      .select(`
        id,
        name,
        email,
        role,
        approved,
        created_at
      `)
      .order("created_at", { ascending: false });

    if (!error) setUsers(data || []);
    setLoading(false);
  };

  const updateUser = async (id, updates) => {
    const { error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", id);

    if (!error) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === id ? { ...u, ...updates } : u
        )
      );
    }
    else{
        console.error("Error updating user:", error);
    }
  };

  return (
    <DashboardLayout title="Users" role="admin">
      <div className="users-page">
        <h2 className="page-title">Users</h2>

        {loading ? (
          <p>Loading users...</p>
        ) : users.length === 0 ? (
          <p>No users found</p>
        ) : (
          <>
            {/* ================= DESKTOP TABLE ================= */}
            <div className="desktop-only">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((u) => (
                    <tr
                      key={u.id}
                      className="clickable-row"
                      onClick={() =>
                        navigate(`/admin/users/${u.id}`)
                      }
                    >
                      <td>{u.name || "-"}</td>
                      <td>{u.email}</td>
                      <td>{u.role}</td>
                      <td>
                        <span
                          className={`user-status ${
                            u.approved ? "approved" : "pending"
                          }`}
                        >
                          {u.approved ? "Approved" : "Pending"}
                        </span>
                      </td>
                      <td>
                        {new Date(
                          u.created_at
                        ).toLocaleDateString()}
                      </td>
                      <td
                        className="actions"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {!u.approved && (
                          <>
                            <button
                              className="approve"
                              onClick={() =>
                                updateUser(u.id, {
                                  approved: true,
                                })
                              }
                            >
                              Approve
                            </button>
                            <button
                              className="reject"
                              onClick={() =>
                                updateUser(u.id, {
                                  approved: false,
                                })
                              }
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ================= MOBILE CARDS ================= */}
            <div className="mobile-only">
              {users.map((u) => (
                <div
                  key={u.id}
                  className="user-card clickable"
                  onClick={() =>
                    navigate(`/admin/users/${u.id}`)
                  }
                >
                  <div className="user-header">
                    <strong>{u.name || "Unnamed User"}</strong>
                    <span
                      className={`user-status ${
                        u.approved ? "approved" : "pending"
                      }`}
                    >
                      {u.approved ? "Approved" : "Pending"}
                    </span>
                  </div>

                  <div className="user-info">
                    <div>
                      <strong>Email:</strong> {u.email}
                    </div>
                    <div>
                      <strong>Role:</strong> {u.role}
                    </div>
                    <div>
                      <strong>Joined:</strong>{" "}
                      {new Date(
                        u.created_at
                      ).toLocaleDateString()}
                    </div>
                  </div>

                  {!u.approved && (
                    <div
                      className="user-actions"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        className="approve"
                        onClick={() =>
                          updateUser(u.id, {
                            approved: true,
                          })
                        }
                      >
                        Approve
                      </button>
                      <button
                        className="reject"
                        onClick={() =>
                          updateUser(u.id, {
                            approved: false,
                          })
                        }
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
