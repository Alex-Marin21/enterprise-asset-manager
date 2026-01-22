import { useState } from 'react';
import './App.css'; 

interface LoginProps {
  onLogin: (username: string, token: string) => void;
}

/**
 * Modern Split-Screen Login Component.
 */
const LoginPage = ({ onLogin }: LoginProps) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    // Basic Auth Token Generation
    const token = 'Basic ' + window.btoa(username + ':' + password);

    try {
      const response = await fetch('http://localhost:8080/api/auth/login', {
        method: 'GET',
        headers: { 'Authorization': token, 'Content-Type': 'application/json' }
      });

      if (response.ok) {
        onLogin(username, token);
      } else {
        setError('Invalid credentials. Please try again.');
      }
    } catch (err) {
      setError('Cannot connect to server. Is Backend running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      
      {/* LEFT SIDE - BRANDING */}
      <div className="login-branding">
        <div className="branding-content">
          <h1>AssetMgr.</h1>
          <p>
            Enterprise Grade Asset Management System.<br/>
            Track, Assign, and Report your hardware inventory with ease.
          </p>
          <div style={{marginTop: '40px', display: 'flex', gap: '10px'}}>
            <span style={{background:'rgba(255,255,255,0.1)', padding:'8px 16px', borderRadius:'20px', fontSize:'0.8rem'}}>Secure</span>
            <span style={{background:'rgba(255,255,255,0.1)', padding:'8px 16px', borderRadius:'20px', fontSize:'0.8rem'}}>Fast</span>
            <span style={{background:'rgba(255,255,255,0.1)', padding:'8px 16px', borderRadius:'20px', fontSize:'0.8rem'}}>Reliable</span>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE - FORM */}
      <div className="login-form-section">
        <div className="login-box">
          <div className="login-header">
            <h2>Welcome back</h2>
            <p>Please enter your details to sign in.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label>Username</label>
              <input 
                type="text" 
                placeholder="Enter your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoFocus
              />
            </div>

            <div className="input-group">
              <label>Password</label>
              <input 
                type="password" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <div style={{
                backgroundColor: '#fee2e2', color: '#991b1b', 
                padding: '12px', borderRadius: '8px', marginBottom: '20px', fontSize: '0.9rem'
              }}>
                ⚠️ {error}
              </div>
            )}

            <button type="submit" className="btn-primary btn-block" disabled={loading}>
              {loading ? 'Verifying...' : 'Sign In'}
            </button>
            
            <div style={{textAlign: 'center', marginTop: '20px', color: '#94a3b8', fontSize: '0.9rem'}}>
              Default: <strong>admin</strong> / <strong>admin123</strong>
            </div>
          </form>
        </div>
      </div>

    </div>
  );
};

export default LoginPage;