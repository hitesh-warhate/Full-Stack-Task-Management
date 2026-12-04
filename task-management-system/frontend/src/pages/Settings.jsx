import React, { useState, useRef } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import authService from '../services/authService';
import { Camera, Save, Moon, Sun, Monitor } from 'lucide-react';
import { API_ORIGIN } from '../services/api';

const Settings = () => {
  const { user, login } = useAuth(); // We can re-use login to update the user in context if needed, or just let the context pick up localStorage
  const { theme, toggleTheme } = useTheme();
  
  const [activeTab, setActiveTab] = useState('profile');
  const [uploading, setUploading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [discordWebhookUrl, setDiscordWebhookUrl] = useState(user?.discord_webhook_url || '');

  // 2FA State
  const [qrCodeUrl, setQrCodeUrl] = useState('');
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [setupMode, setSetupMode] = useState(false);
  const [is2FAEnabled, setIs2FAEnabled] = useState(user?.is_two_factor_enabled || false);
  
  const fileInputRef = useRef(null);

  const handleAvatarClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Optional client-side validation
    if (!file.type.match('image.*')) {
      setErrorMsg('Please select an image file (jpeg, png, webp)');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('File size must be less than 5MB');
      return;
    }

    setUploading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const formData = new FormData();
      formData.append('avatar', file);
      
      const response = await authService.uploadProfilePicture(formData);
      setSuccessMsg('Profile picture updated successfully!');
      
      // Update local storage and force a reload or context update
      // A simple reload works to pick up the new user data, or we could update AuthContext state.
      setTimeout(() => {
        window.location.reload();
      }, 1000);
      
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleUpdateIntegrations = async () => {
    setUploading(true);
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await authService.updateIntegrations({ discord_webhook_url: discordWebhookUrl });
      setSuccessMsg('Integrations updated successfully!');
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to update integrations');
    } finally {
      setUploading(false);
    }
  };

  const getAvatarUrl = () => {
    if (user?.avatar_url) {
      // Check if it's an absolute URL, otherwise prepend backend URL
      if (user.avatar_url.startsWith('http')) return user.avatar_url;
      return `${API_ORIGIN}${user.avatar_url}`;
    }
    return null;
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your account settings and preferences.</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        <div className="flex border-b border-gray-100 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex-1 py-4 text-sm font-medium text-center transition-colors ${
              activeTab === 'profile' 
                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400' 
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            Profile
          </button>
          <button
            onClick={() => setActiveTab('appearance')}
            className={`flex-1 py-4 text-sm font-medium text-center transition-colors ${
              activeTab === 'appearance' 
                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400' 
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            Appearance
          </button>
          <button
            onClick={() => setActiveTab('integrations')}
            className={`flex-1 py-4 text-sm font-medium text-center transition-colors ${
              activeTab === 'integrations' 
                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400' 
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            Integrations
          </button>
          <button
            onClick={() => setActiveTab('security')}
            className={`flex-1 py-4 text-sm font-medium text-center transition-colors ${
              activeTab === 'security' 
                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400' 
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            Security
          </button>
        </div>

        <div className="p-6 sm:p-8">
          {successMsg && (
            <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-lg text-sm">
              {successMsg}
            </div>
          )}
          {errorMsg && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-lg text-sm">
              {errorMsg}
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Profile Picture</h3>
                <div className="flex items-center gap-6">
                  <div className="relative group cursor-pointer" onClick={handleAvatarClick}>
                    <div className="h-24 w-24 rounded-full overflow-hidden bg-gray-100 dark:bg-gray-700 flex items-center justify-center border-4 border-white dark:border-gray-800 shadow-lg">
                      {getAvatarUrl() ? (
                        <img src={getAvatarUrl()} alt={user?.name} className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-3xl font-bold text-gray-400 dark:text-gray-500 uppercase">
                          {user?.name?.charAt(0) || 'U'}
                        </span>
                      )}
                    </div>
                    <div className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="text-white h-6 w-6" />
                    </div>
                  </div>
                  <div>
                    <button 
                      onClick={handleAvatarClick}
                      disabled={uploading}
                      className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                    >
                      {uploading ? 'Uploading...' : 'Change Picture'}
                    </button>
                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                      JPG, PNG or WebP. Max size of 5MB.
                    </p>
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/png, image/jpeg, image/webp" 
                      onChange={handleFileChange}
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100 dark:border-gray-700 pt-8">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Personal Information</h3>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Full Name</label>
                    <input
                      type="text"
                      disabled
                      value={user?.name || ''}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-500 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                    <input
                      type="email"
                      disabled
                      value={user?.email || ''}
                      className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-500 dark:text-gray-400 cursor-not-allowed"
                    />
                  </div>
                </div>
                <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                  Contact support to update your name or email address.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Theme</h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <button
                  onClick={() => theme !== 'light' && toggleTheme()}
                  className={`flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all ${
                    theme === 'light' 
                      ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/10' 
                      : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-gray-600'
                  }`}
                >
                  <div className={`p-3 rounded-full ${theme === 'light' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'}`}>
                    <Sun className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">Light Mode</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Clean and bright appearance</p>
                  </div>
                </button>
                
                <button
                  onClick={() => theme !== 'dark' && toggleTheme()}
                  className={`flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all ${
                    theme === 'dark' 
                      ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/10' 
                      : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-gray-600'
                  }`}
                >
                  <div className={`p-3 rounded-full ${theme === 'dark' ? 'bg-blue-900/30 text-blue-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400'}`}>
                    <Moon className="h-6 w-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 dark:text-white">Dark Mode</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Easy on the eyes in low light</p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'integrations' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Discord Notifications</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Receive a message in your Discord server whenever you complete a Goal!
                </p>
                <div className="flex flex-col gap-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Discord Webhook URL</label>
                  <input
                    type="url"
                    value={discordWebhookUrl}
                    onChange={(e) => setDiscordWebhookUrl(e.target.value)}
                    placeholder="https://discord.com/api/webhooks/..."
                    className="w-full px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                  />
                  <button 
                    onClick={handleUpdateIntegrations}
                    disabled={uploading}
                    className="mt-2 w-fit px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                  >
                    {uploading ? 'Saving...' : 'Save Webhook'}
                  </button>
                </div>
              </div>

              <div className="border-t border-gray-100 dark:border-gray-700 pt-8">
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Google Calendar Sync</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                  Copy the link below and add it to your Google Calendar (or any other calendar app) via "Add by URL".
                </p>
                <div className="flex flex-col gap-2">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">iCal Feed URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={user?.gcal_sync_token ? `${API_ORIGIN}/api/calendar/feed/${user.gcal_sync_token}.ics` : 'Generating... please refresh.'}
                      className="flex-1 px-4 py-2 bg-gray-50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-lg text-gray-500 dark:text-gray-400"
                    />
                    <button 
                      onClick={() => {
                        if (user?.gcal_sync_token) {
                          navigator.clipboard.writeText(`${API_ORIGIN}/api/calendar/feed/${user.gcal_sync_token}.ics`);
                          setSuccessMsg('URL copied to clipboard!');
                        }
                      }}
                      className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      Copy
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">Two-Factor Authentication (2FA)</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                  Add an extra layer of security to your account by requiring a code from your authenticator app when you sign in.
                </p>
                
                {is2FAEnabled ? (
                  <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-6">
                    <div className="flex items-center gap-3 text-green-700 dark:text-green-400 mb-2">
                      <div className="p-1 bg-green-100 dark:bg-green-800 rounded-full">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                      </div>
                      <h4 className="font-semibold text-lg">2FA is Enabled</h4>
                    </div>
                    <p className="text-sm text-green-600 dark:text-green-500 mt-2">
                      Your account is protected. You will need your authenticator app to sign in.
                    </p>
                    {/* Disabling 2FA typically requires backend endpoint, which we can add later if needed. For now, showing it's enabled. */}
                  </div>
                ) : !setupMode ? (
                  <button 
                    onClick={handleSetup2FA}
                    disabled={uploading}
                    className="px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                  >
                    {uploading ? 'Setting up...' : 'Enable 2FA'}
                  </button>
                ) : (
                  <div className="bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 rounded-xl p-6 space-y-6">
                    <div className="space-y-2">
                      <h4 className="font-semibold text-gray-900 dark:text-white">Step 1: Scan the QR Code</h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Open your authenticator app (like Google Authenticator or Authy) and scan this QR code.
                      </p>
                    </div>
                    
                    {qrCodeUrl && (
                      <div className="bg-white p-4 rounded-lg inline-block border border-gray-200">
                        <img src={qrCodeUrl} alt="2FA QR Code" className="w-48 h-48" />
                      </div>
                    )}
                    
                    <div className="space-y-2 pt-4 border-t border-gray-200 dark:border-gray-700">
                      <h4 className="font-semibold text-gray-900 dark:text-white">Step 2: Enter the 6-digit code</h4>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Enter the code generated by your app to verify setup.
                      </p>
                      <div className="flex gap-4 max-w-sm mt-2">
                        <input
                          type="text"
                          maxLength={6}
                          value={twoFactorCode}
                          onChange={(e) => setTwoFactorCode(e.target.value.replace(/[^0-9]/g, ''))}
                          placeholder="000000"
                          className="flex-1 text-center tracking-[0.5em] text-xl px-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                        <button 
                          onClick={handleVerify2FA}
                          disabled={uploading || twoFactorCode.length !== 6}
                          className="px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
                        >
                          Verify
                        </button>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => { setSetupMode(false); setQrCodeUrl(''); }}
                      className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                    >
                      Cancel Setup
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
