import React, { useState } from 'react';
import { Save, KeyRound } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function StudentProfilePage({ role = 'student' }) {
  const { user, refreshMe } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState({
    full_name: user?.full_name || '',
    student_id: user?.student_id || '',
    phone: user?.phone || '',
    department: user?.department || '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwords, setPasswords] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await api.put('/students/profile.php', profile);
      await refreshMe();
      showToast('Profile details updated successfully.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwords.new_password.length < 8) {
      showToast('New password must be at least 8 characters.', 'error');
      return;
    }
    if (passwords.new_password !== passwords.confirm_password) {
      showToast('New passwords do not match.', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      await api.post('/students/change-password.php', passwords);
      setPasswords({ current_password: '', new_password: '', confirm_password: '' });
      showToast('Password changed successfully.');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <DashboardLayout
      role={role}
      title={role === 'admin' ? 'Admin Profile' : 'My Profile'}
      subtitle="Manage your personal information and account security"
    >
      <div className="grid-2" style={{ maxWidth: 980, alignItems: 'start' }}>
        <div className="card card-pad">
          <h2 className="display-font" style={{ margin: '0 0 18px', color: 'var(--green-900)' }}>
            Personal Details
          </h2>
          <form onSubmit={handleSaveProfile}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input className="form-input" value={user?.email || ''} disabled style={{ background: 'var(--cream-100)' }} />
            </div>
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                className="form-input"
                required
                value={profile.full_name}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
              />
            </div>
            {role === 'student' && (
              <div className="form-group">
                <label className="form-label">Student ID</label>
                <input
                  className="form-input"
                  value={profile.student_id}
                  onChange={(e) => setProfile({ ...profile, student_id: e.target.value })}
                />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                className="form-input"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Department</label>
              <input
                className="form-input"
                value={profile.department}
                onChange={(e) => setProfile({ ...profile, department: e.target.value })}
              />
            </div>
            <button type="submit" disabled={savingProfile} className="btn btn-primary">
              <Save size={16} /> {savingProfile ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        <div className="card card-pad">
          <h2 className="display-font" style={{ margin: '0 0 18px', color: 'var(--green-900)' }}>
            Change Password
          </h2>
          <form onSubmit={handleChangePassword}>
            <div className="form-group">
              <label className="form-label">Current Password</label>
              <input
                type="password"
                className="form-input"
                required
                value={passwords.current_password}
                onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">New Password (min 8 chars)</label>
              <input
                type="password"
                className="form-input"
                required
                minLength={8}
                value={passwords.new_password}
                onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Confirm New Password</label>
              <input
                type="password"
                className="form-input"
                required
                value={passwords.confirm_password}
                onChange={(e) => setPasswords({ ...passwords, confirm_password: e.target.value })}
              />
            </div>
            <button type="submit" disabled={savingPassword} className="btn btn-accent">
              <KeyRound size={16} /> {savingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
