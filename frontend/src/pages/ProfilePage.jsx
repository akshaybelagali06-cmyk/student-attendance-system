import React, { useState } from 'react';
import { UserCircle, Mail, User, Shield, Save } from 'lucide-react';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Badge from '../components/ui/Badge';
import useAuthStore from '../store/authStore';
import useUiStore from '../store/uiStore';

const ProfilePage = () => {
  const { user, updateProfile, isLoading } = useAuthStore();
  const { addToast } = useUiStore();

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});

  const handleChange = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  const handlePwd = (e) => setPwd((p) => ({ ...p, [e.target.name]: e.target.value }));

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      await updateProfile({ name: form.name, email: form.email });
      addToast('Profile updated successfully', 'success');
    } catch {
      /* toast handled in store */
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!pwd.currentPassword) errs.currentPassword = 'Current password required';
    if (!pwd.newPassword || pwd.newPassword.length < 6) errs.newPassword = 'Min 6 characters';
    if (pwd.newPassword !== pwd.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    try {
      await updateProfile({
        currentPassword: pwd.currentPassword,
        password: pwd.newPassword,
      });
      addToast('Password changed successfully', 'success');
      setPwd({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch {
      /* toast handled in store */
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500">
          <UserCircle size={20} />
        </span>
        <div>
          <h1 className="text-xl font-bold text-[var(--text-primary)]">Profile</h1>
          <p className="text-sm text-[var(--text-secondary)]">Manage your account information</p>
        </div>
      </div>

      {/* Identity card */}
      <Card>
        <div className="flex items-center space-x-4">
          <div className="flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-xl font-bold uppercase ring-2 ring-indigo-500/20">
            {user?.name?.substring(0, 2) || 'AD'}
          </div>
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]">{user?.name || 'Admin User'}</h2>
            <p className="text-sm text-[var(--text-secondary)]">{user?.email}</p>
            <div className="mt-2">
              <Badge variant="primary">
                <Shield size={12} className="mr-1" />
                {user?.role || 'admin'}
              </Badge>
            </div>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile details */}
        <Card title="Account Details" subtitle="Update your name and email">
          <form onSubmit={saveProfile} className="space-y-4">
            <Input label="Full Name" name="name" value={form.name} onChange={handleChange} icon={<User size={18} />} />
            <Input label="Email" name="email" type="email" value={form.email} onChange={handleChange} icon={<Mail size={18} />} />
            <Button type="submit" variant="primary" icon={<Save size={16} />} isLoading={isLoading} className="w-full">
              Save Changes
            </Button>
          </form>
        </Card>

        {/* Change password */}
        <Card title="Change Password" subtitle="Keep your account secure">
          <form onSubmit={savePassword} className="space-y-4">
            <Input
              label="Current Password"
              name="currentPassword"
              type="password"
              value={pwd.currentPassword}
              onChange={handlePwd}
              error={errors.currentPassword}
            />
            <Input
              label="New Password"
              name="newPassword"
              type="password"
              value={pwd.newPassword}
              onChange={handlePwd}
              error={errors.newPassword}
            />
            <Input
              label="Confirm New Password"
              name="confirmPassword"
              type="password"
              value={pwd.confirmPassword}
              onChange={handlePwd}
              error={errors.confirmPassword}
            />
            <Button type="submit" variant="secondary" icon={<Save size={16} />} isLoading={isLoading} className="w-full">
              Update Password
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
};

export default ProfilePage;
