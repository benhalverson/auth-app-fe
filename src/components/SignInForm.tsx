import { useState } from 'react';
import type { FormEvent } from 'react';
import { useAuth } from '../contexts/useAuth';
import './AuthForm.css';

export function SignInForm({ onToggle }: { onToggle: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
    const { signIn, signInWithPasskey } = useAuth();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await signIn(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-form">
      <h2>Welcome Back</h2>
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            disabled={isLoading}
          />
        </div>
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
            disabled={isLoading}
          />
        </div>
        {error && <div className="error-message">{error}</div>}
        <button type="submit" className="submit-btn" disabled={isLoading}>
          {isLoading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
      <div className="separator">
        <span>or</span>
      </div>
      <button
        type="button"
        onClick={async () => {
          setError('');
          setIsLoading(true);
          try {
            await signInWithPasskey();
          } catch (e) {
            setError(e instanceof Error ? e.message : 'Passkey sign-in failed');
          } finally {
            setIsLoading(false);
          }
        }}
        className="secondary-btn"
        disabled={isLoading}
      >
        Use Passkey
      </button>
      <div className="form-footer">
        Don't have an account?{' '}
        <button onClick={onToggle} className="link-btn" disabled={isLoading}>
          Sign Up
        </button>
      </div>
    </div>
  );
}
