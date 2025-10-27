import { useState } from 'react';
import { useAuth } from '../contexts/useAuth';
import './Dashboard.css';

export function Dashboard() {
  const { user, signOut, createPasskey, linkGoogleAccount } = useAuth();
  const [status, setStatus] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [linkStatus, setLinkStatus] = useState<string>('');
  const [linkError, setLinkError] = useState<string>('');

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
        <button onClick={signOut} className="sign-out-btn">
          Sign Out
        </button>
      </div>
      <div className="dashboard-content">
        <div className="user-info">
          <h2>Welcome{user?.name ? `, ${user.name}` : ''}!</h2>
          <p className="user-email">{user?.email}</p>
          <div className="user-id">
            <span className="label">User ID:</span>
            <code>{user?.id}</code>
          </div>
        </div>
        <div className="passkey-card">
          <h3>Passkeys</h3>
          <p>Use a device-based passkey for one-tap, passwordless sign-in.</p>
          <button
            className="submit-btn"
            onClick={async () => {
              setStatus('');
              setError('');
              try {
                await createPasskey();
                setStatus('Passkey created successfully.');
              } catch (e) {
                setError(e instanceof Error ? e.message : 'Failed to create passkey');
              }
            }}
          >
            Create a Passkey
          </button>
          {status && <div className="notice success">{status}</div>}
          {error && <div className="notice error">{error}</div>}
        </div>
        <div className="passkey-card">
          <h3>Link Google Account</h3>
          <p>Connect your Google account to sign in with One Tap.</p>
          <button
            className="submit-btn"
            onClick={async () => {
              setLinkStatus('');
              setLinkError('');
              try {
                await linkGoogleAccount();
                setLinkStatus('Google account linked successfully.');
              } catch (e) {
                setLinkError(e instanceof Error ? e.message : 'Failed to link Google account');
              }
            }}
          >
            Link Google Account
          </button>
          {linkStatus && <div className="notice success">{linkStatus}</div>}
          {linkError && <div className="notice error">{linkError}</div>}
        </div>
      </div>
    </div>
  );
}
