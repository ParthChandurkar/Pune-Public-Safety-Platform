import React, { useState, useEffect } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Card, Icon } from '../components/Common';

const PoliceLoginPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login, user } = useAuth();

  useEffect(() => {
    if (user && (user.role === 'city_admin' || user.role === 'region_admin')) {
      navigate('/police');
    }
  }, [user, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(username, password)) {
      navigate('/police');
    } else {
      setError('Invalid username or password. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
         <NavLink to="/" className="flex items-center justify-center space-x-3 mb-6 group">
            <div className="bg-primary-600 p-3 rounded-lg group-hover:bg-primary-700 transition-colors">
                <Icon name="shield" className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-neutral-100 group-hover:text-primary-400 transition-colors">Police Portal Login</h1>
          </NavLink>
        <Card className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-neutral-300 mb-1">
                Username
              </label>
              <div className="relative">
                 <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                   <Icon name="at-symbol" className="h-5 w-5 text-neutral-400" />
                </div>
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setError('');
                  }}
                  placeholder="e.g., pune_admin"
                  className="appearance-none block w-full pl-10 px-3 py-2 border border-neutral-600 bg-neutral-700 text-neutral-200 rounded-md placeholder-neutral-500 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password"className="block text-sm font-medium text-neutral-300 mb-1">
                Password
              </label>
              <div className="relative">
                 <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                   <Icon name="lock-closed" className="h-5 w-5 text-neutral-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setError('');
                  }}
                  placeholder="•••••••••"
                  className="appearance-none block w-full pl-10 px-3 py-2 border border-neutral-600 bg-neutral-700 text-neutral-200 rounded-md placeholder-neutral-500 focus:outline-none focus:ring-primary-500 focus:border-primary-500 sm:text-sm"
                />
              </div>
            </div>

            {error && <p className="text-sm text-red-400 text-center">{error}</p>}

            <div>
              <button
                type="submit"
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 transition-colors"
              >
                Sign In
              </button>
            </div>
          </form>
           <p className="text-xs text-neutral-500 mt-6 text-center">
                Hint: Use usernames like `pune_admin` or `katraj_admin` with password `12345`.
            </p>
        </Card>
      </div>
    </div>
  );
};

export default PoliceLoginPage;