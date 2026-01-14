import React, { useEffect, useState } from 'react';
import { Team, User } from '../types';
import { api } from '../services/api';
import { calculateWorkingExperienceMonths, formatJoinDate } from '../utils';

const SuperAdminDashboard: React.FC = () => {
  const [teams, setTeams] = useState<Team[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [adminProfile, setAdminProfile] = useState<User | null>(null);
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    refresh();
  }, []);

  const refresh = async () => {
    setLoading(true);
    try {
      const [t, u, me] = await Promise.all([api.getTeams(), api.getUsers(), api.getCurrentUser()]);
      setTeams(t);
      setUsers(u as User[]);
      setAdminProfile(me);
    } catch (err: any) {
      setMessage(err.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  const saveTeam = async () => {
    if (!selectedTeam) return;
    setLoading(true);
    try {
      await api.updateTeam(selectedTeam);
      setMessage('Team updated');
      await refresh();
    } catch (err: any) {
      setMessage(err.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  const saveUser = async () => {
    if (!selectedUser) return;
    setLoading(true);
    try {
      await api.updateUser(selectedUser as User);
      setMessage('User updated');
      await refresh();
    } catch (err: any) {
      setMessage(err.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  

  const addTeam = async () => {
    const id = prompt('Enter new team id (e.g. team-7):');
    const name = prompt('Enter team name:');
    if (!id || !name) return;
    setLoading(true);
    try {
      await api.addTeam({ id, name, managerId: '', hrId: '', employeeIds: [] });
      setMessage('Team added');
      await refresh();
    } catch (err: any) {
      setMessage(err.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  const addUser = async () => {
    const id = prompt('Enter new user id (e.g. t7emp1):');
    const username = prompt('Enter username:');
    const name = prompt('Enter full name:');
    const email = prompt('Enter email:');
    const role = prompt('Enter role (Employee|Manager|HR|SuperAdmin|CEO|CFO|CHO):') || 'Employee';
    const teamId = prompt('Team id (e.g. team-1):') || '';
    const avatar = prompt('Avatar URL (optional):') || '';
    const password = prompt('Password for user (optional):') || '';
    if (!id || !username || !name) return;
    setLoading(true);
    try {
      await api.addUser({ id, username, password, name, email, role: role as any, teamId, avatar } as any);
      setMessage('User added');
      await refresh();
    } catch (err: any) {
      setMessage(err.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  const saveProfile = async () => {
    if (!adminProfile) return;
    setLoading(true);
    try {
      await api.updateUser(adminProfile as User);
      // update session storage so current session reflects changes
      const { password, ...safe } = adminProfile as any;
      localStorage.setItem('vdart_db_session', JSON.stringify(safe));
      setMessage('Profile updated');
      await refresh();
    } catch (err: any) {
      setMessage(err.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  const addUserToTeam = async (teamId: string) => {
    const userId = prompt('Enter existing user id to add (e.g. t1emp1):');
    if (!userId) return;
    setLoading(true);
    try {
      await api.addTeamMember(teamId, userId);
      setMessage('Member added to team');
      await refresh();
    } catch (err: any) {
      setMessage(err.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  const removeUserFromTeam = async (teamId: string, userId: string) => {
    if (!confirm('Remove user from team?')) return;
    setLoading(true);
    try {
      await api.removeTeamMember(teamId, userId, true);
      setMessage('Member removed from team');
      await refresh();
    } catch (err: any) {
      setMessage(err.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-bold">SuperAdmin — Company Management</h2>
      {message && <div className="text-sm text-slate-600">{message}</div>}

      <div className="bg-white rounded p-4 shadow-sm border w-full">
        <h3 className="font-bold mb-3">Your Profile</h3>
        {!adminProfile ? (
          <p className="text-sm text-slate-400">Loading profile…</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block">Name
                <input className="w-full border rounded p-2" value={adminProfile.name} onChange={(e) => setAdminProfile({ ...adminProfile, name: e.target.value })} />
              </label>
              <label className="block mt-2">Email
                <input className="w-full border rounded p-2" value={adminProfile.email} onChange={(e) => setAdminProfile({ ...adminProfile, email: e.target.value })} />
              </label>
              <label className="block mt-2">Avatar URL
                <input className="w-full border rounded p-2" value={adminProfile.avatar} onChange={(e) => setAdminProfile({ ...adminProfile, avatar: e.target.value })} />
              </label>
            </div>
            <div>
              <label className="block">Username
                <input className="w-full border rounded p-2" value={adminProfile.username} onChange={(e) => setAdminProfile({ ...adminProfile, username: e.target.value })} />
              </label>
              <label className="block mt-2">Password
                <input type="password" className="w-full border rounded p-2" value={(adminProfile as any).password || ''} onChange={(e) => setAdminProfile({ ...adminProfile, password: e.target.value })} />
              </label>
              <div className="mt-4 flex gap-2">
                <button onClick={saveProfile} className="px-3 py-2 bg-indigo-600 text-white rounded">Save Profile</button>
              </div>
            </div>
            <div className="flex items-center justify-center">
              <img src={adminProfile.avatar} alt="avatar" className="w-28 h-28 rounded-full border" />
            </div>
          </div>
        )}
      </div>
      <div className="flex gap-6">
        <div className="w-1/3 bg-white rounded p-4 shadow-sm border">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold">Teams</h3>
            <div>
              <button onClick={addTeam} className="text-xs text-indigo-600 mr-2">Add Team</button>
              <button onClick={addUser} className="text-xs text-indigo-600">Add User</button>
            </div>
          </div>
          {loading && <p className="text-sm">Loading…</p>}
          <ul className="space-y-2">
            {teams.map(team => (
              <li key={team.id} className="p-2 border rounded cursor-pointer" onClick={() => { setSelectedTeam(team); setSelectedUser(null); }}>
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-bold">{team.name}</div>
                    <div className="text-xs text-slate-400">{team.id}</div>
                  </div>
                  <div className="text-xs">
                    <button onClick={(e) => { e.stopPropagation(); addUserToTeam(team.id); }} className="text-indigo-600 mr-2">+ member</button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="w-1/3 bg-white rounded p-4 shadow-sm border">
          <h3 className="font-bold mb-3">Team Details</h3>
          {!selectedTeam ? (
            <p className="text-sm text-slate-400">Select a team to edit</p>
          ) : (
            <div className="space-y-3">
              <label className="block">Name
                <input className="w-full border rounded p-2" value={selectedTeam.name} onChange={(e) => setSelectedTeam({ ...selectedTeam, name: e.target.value })} />
              </label>
              <label className="block">Manager Id
                <input className="w-full border rounded p-2" value={selectedTeam.managerId} onChange={(e) => setSelectedTeam({ ...selectedTeam, managerId: e.target.value })} />
              </label>
              <label className="block">HR Id
                <input className="w-full border rounded p-2" value={selectedTeam.hrId} onChange={(e) => setSelectedTeam({ ...selectedTeam, hrId: e.target.value })} />
              </label>
              <div>
                <div className="font-bold mb-2">Members</div>
                <ul className="space-y-1">
                  {selectedTeam.employeeIds.map(id => {
                    const u = users.find(x => x.id === id);
                    return (
                      <li key={id} className="flex justify-between items-center">
                        <div className="text-sm">{u ? u.name : id}</div>
                        <div>
                          <button onClick={() => removeUserFromTeam(selectedTeam.id, id)} className="text-red-500 text-xs">remove</button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className="flex gap-2">
                <button onClick={saveTeam} className="px-3 py-2 bg-indigo-600 text-white rounded">Save</button>
                <button onClick={() => setSelectedTeam(null)} className="px-3 py-2 border rounded">Close</button>
              </div>
            </div>
          )}
        </div>

        <div className="w-1/3 bg-white rounded p-4 shadow-sm border">
          <h3 className="font-bold mb-3">Users</h3>
          <div className="mb-2">
            <input
              type="text"
              placeholder="Search employees or managers..."
              className="w-full border rounded p-2 text-sm"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
            />
          </div>
          <div className="max-h-[400px] overflow-y-auto">
            {users
              .filter(u => (u.role === 'Employee' || u.role === 'Manager'))
              .filter(u => {
                if (!userSearch) return true;
                const q = userSearch.toLowerCase();
                return (
                  u.name.toLowerCase().includes(q) ||
                  u.id.toLowerCase().includes(q) ||
                  (u.username && u.username.toLowerCase().includes(q))
                );
              })
              .map(u => (
                <div key={u.id} className="p-2 border-b cursor-pointer" onClick={() => { setSelectedUser(u); setSelectedTeam(null); }}>
                  <div className="flex justify-between">
                    <div>
                      <div className="font-bold">{u.name}</div>
                      <div className="text-xs text-slate-400">{u.id} • {u.role} • {u.teamId}</div>
                    </div>
                  </div>
                </div>
              ))}
          </div>

          {selectedUser && (
              <div className="mt-4 space-y-2">
              <label className="block">Name
                <input className="w-full border rounded p-2" value={selectedUser.name} onChange={(e) => setSelectedUser({ ...selectedUser, name: e.target.value })} />
              </label>
              <label className="block">Email
                <input className="w-full border rounded p-2" value={selectedUser.email} onChange={(e) => setSelectedUser({ ...selectedUser, email: e.target.value })} />
              </label>
              <label className="block">Join Date
                <input
                  type="date"
                  className="w-full border rounded p-2"
                  value={selectedUser.joinDate ? new Date(selectedUser.joinDate).toISOString().slice(0,10) : ''}
                  onChange={(e) => setSelectedUser({ ...selectedUser, joinDate: e.target.value })}
                />
                <div className="text-xs text-slate-500 mt-1">Experience: <span className="font-bold">{calculateWorkingExperienceMonths(selectedUser.joinDate)} months</span> {selectedUser.joinDate ? `• Joined ${formatJoinDate(selectedUser.joinDate)}` : ''}</div>
              </label>
              <label className="block">Role
                <input className="w-full border rounded p-2" value={selectedUser.role as string} onChange={(e) => setSelectedUser({ ...selectedUser, role: e.target.value as any })} />
              </label>
              <label className="block">Team Id
                <input className="w-full border rounded p-2" value={selectedUser.teamId} onChange={(e) => setSelectedUser({ ...selectedUser, teamId: e.target.value })} />
              </label>
              <label className="block">Avatar URL
                <input className="w-full border rounded p-2" value={selectedUser.avatar} onChange={(e) => setSelectedUser({ ...selectedUser, avatar: e.target.value })} />
              </label>
              <div className="flex gap-2">
                <button onClick={saveUser} className="px-3 py-2 bg-indigo-600 text-white rounded">Save User</button>
                <button onClick={() => {
                  // quick-set months: prompt for months and set joinDate accordingly
                  const m = prompt('Enter working experience in months (e.g. 18):');
                  if (!m) return;
                  const months = parseInt(m, 10);
                  if (isNaN(months) || months < 0) return alert('Invalid months');
                  const now = new Date();
                  const join = new Date(now.getFullYear(), now.getMonth() - months, now.getDate());
                  setSelectedUser({ ...selectedUser, joinDate: join.toISOString().slice(0,10) });
                }} className="px-3 py-2 border rounded">Set by months</button>
                <button onClick={() => setSelectedUser(null)} className="px-3 py-2 border rounded">Close</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
