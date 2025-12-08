
import React, { useState, useEffect } from 'react';
import { db } from '../services/mockDb';
import { User, UserRole } from '../types';
import { Users, Plus, Trash2, Shield, Edit2, X, Save } from 'lucide-react';

export const UserManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  
  const [formData, setFormData] = useState({
      username: '',
      password: '',
      full_name: '',
      role: UserRole.STAFF
  });

  useEffect(() => {
    setUsers(db.getUsers());
  }, []);

  const openAddModal = () => {
      setEditingUser(null);
      setFormData({ username: '', password: '', full_name: '', role: UserRole.STAFF });
      setIsModalOpen(true);
  };

  const openEditModal = (user: User) => {
      setEditingUser(user);
      setFormData({ 
          username: user.username, 
          password: user.password || '', 
          full_name: user.full_name, 
          role: user.role 
      });
      setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
      if (confirm("Are you sure you want to delete this user?")) {
          db.deleteUser(id);
          setUsers([...db.getUsers()]);
      }
  };

  const handleSave = () => {
      if (!formData.username || !formData.password || !formData.full_name) {
          alert("All fields are required");
          return;
      }

      if (editingUser) {
          db.updateUser({
              ...editingUser,
              username: formData.username,
              password: formData.password,
              full_name: formData.full_name,
              role: formData.role
          });
      } else {
          db.addUser({
              username: formData.username,
              password: formData.password,
              full_name: formData.full_name,
              role: formData.role
          });
      }

      setUsers([...db.getUsers()]);
      setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
               <Shield className="w-6 h-6 text-blue-600"/> User Management
           </h2>
           <p className="text-slate-500 text-sm">Create and manage access for staff and admins</p>
        </div>
        <button 
            onClick={openAddModal}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold flex items-center shadow hover:bg-blue-700"
        >
            <Plus className="w-5 h-5 mr-2" /> Add User
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase">User Profile</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase">Role</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase">Username</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase">Password</th>
                    <th className="p-4 text-xs font-bold text-slate-500 uppercase text-center">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {users.map(user => (
                    <tr key={user.id} className="hover:bg-slate-50">
                        <td className="p-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                                    {user.full_name.charAt(0)}
                                </div>
                                <div>
                                    <div className="font-bold text-slate-800">{user.full_name}</div>
                                    <div className="text-xs text-slate-500">ID: {user.id}</div>
                                </div>
                            </div>
                        </td>
                        <td className="p-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                                user.role === UserRole.SUPER_ADMIN ? 'bg-purple-100 text-purple-700' :
                                user.role === UserRole.ADMIN ? 'bg-blue-100 text-blue-700' :
                                'bg-slate-100 text-slate-700'
                            }`}>
                                {user.role.replace('_', ' ')}
                            </span>
                        </td>
                        <td className="p-4 font-mono text-sm text-slate-600">{user.username}</td>
                        <td className="p-4 font-mono text-sm text-slate-400">••••••</td>
                        <td className="p-4 text-center">
                            <div className="flex justify-center gap-2">
                                <button 
                                    onClick={() => openEditModal(user)}
                                    className="p-2 text-blue-600 hover:bg-blue-50 rounded border border-blue-200"
                                >
                                    <Edit2 className="w-4 h-4" />
                                </button>
                                <button 
                                    onClick={() => handleDelete(user.id)}
                                    disabled={user.role === UserRole.SUPER_ADMIN} 
                                    className="p-2 text-red-600 hover:bg-red-50 rounded border border-red-200 disabled:opacity-30 disabled:cursor-not-allowed"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
      </div>

      {isModalOpen && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
                  <div className="p-5 border-b bg-slate-50 rounded-t-xl flex justify-between items-center">
                      <h3 className="text-lg font-bold text-slate-800">{editingUser ? 'Edit User' : 'New User'}</h3>
                      <button onClick={() => setIsModalOpen(false)}><X className="w-5 h-5 text-slate-400"/></button>
                  </div>
                  <div className="p-6 space-y-4">
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Name</label>
                          <input 
                              type="text" 
                              className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                              value={formData.full_name}
                              onChange={e => setFormData({...formData, full_name: e.target.value})}
                          />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                          <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Role</label>
                              <select 
                                  className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                                  value={formData.role}
                                  onChange={e => setFormData({...formData, role: e.target.value as UserRole})}
                              >
                                  <option value={UserRole.STAFF}>Staff</option>
                                  <option value={UserRole.ADMIN}>Admin</option>
                                  <option value={UserRole.SUPER_ADMIN}>Super Admin</option>
                              </select>
                          </div>
                          <div>
                              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Username</label>
                              <input 
                                  type="text" 
                                  className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                                  value={formData.username}
                                  onChange={e => setFormData({...formData, username: e.target.value})}
                              />
                          </div>
                      </div>
                      <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Password</label>
                          <input 
                              type="text" 
                              className="w-full border rounded-lg p-2.5 outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                              value={formData.password}
                              onChange={e => setFormData({...formData, password: e.target.value})}
                          />
                      </div>
                  </div>
                  <div className="p-5 border-t flex justify-end gap-3">
                      <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded">Cancel</button>
                      <button onClick={handleSave} className="px-6 py-2 bg-blue-600 text-white font-bold rounded shadow hover:bg-blue-700 flex items-center">
                          <Save className="w-4 h-4 mr-2" /> Save User
                      </button>
                  </div>
              </div>
          </div>
      )}
    </div>
  );
};
