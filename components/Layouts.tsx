
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Region } from '../types';
import { Icon } from './Common';

interface PublicLayoutProps {
  children: React.ReactNode;
  activeRegion: Region;
  onRegionChange: (region: Region) => void;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({ children, activeRegion, onRegionChange }) => {
  const regions = [Region.Pune, Region.Katraj, Region.Hadapsar, Region.Alandi];
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };
  
  return (
    <div className="min-h-screen bg-neutral-900">
      <header className="bg-neutral-800/80 backdrop-blur-sm border-b border-neutral-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-primary-600 p-2 rounded-lg">
                <Icon name="shield" className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-neutral-100">Pune Safety Platform</h1>
          </div>
          { user ? (
             <button onClick={handleLogout} className="flex items-center text-sm font-medium text-neutral-300 hover:text-primary-400">
                <Icon name="log-out" className="w-5 h-5 mr-2" />
                Sign Out
            </button>
          ) : (
            <NavLink to="/police/login" className="text-sm font-medium text-primary-500 hover:text-primary-400">
              Police Login
            </NavLink>
          )}
        </div>
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex space-x-1 border-b border-neutral-700">
                {regions.map(region => (
                    <button
                        key={region}
                        onClick={() => onRegionChange(region)}
                        className={`px-6 py-3 text-lg font-semibold border-b-4 transition-colors duration-200 ${
                            activeRegion === region 
                            ? 'border-primary-500 text-primary-400'
                            : 'border-transparent text-neutral-400 hover:text-neutral-200 hover:border-neutral-600'
                        }`}
                    >
                        {region}
                    </button>
                ))}
            </div>
        </nav>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
};

// --- Police Layout ---

const navItems = [
    { name: 'Overview', icon: 'layout-dashboard', key: 'overview' },
    { name: 'Alerts Manager', icon: 'siren', key: 'alerts' },
    { name: 'Criminal Records', icon: 'database', key: 'records' },
    { name: 'Predictions & Insights', icon: 'brain-circuit', key: 'predictions' },
    { name: 'Audit Logs', icon: 'history', key: 'audit', adminOnly: true },
];

const Sidebar: React.FC<{activePage: string, setActivePage: (page: string) => void}> = ({ activePage, setActivePage }) => {
    const { user } = useAuth();

    return (
        <aside className="w-64 bg-neutral-900 text-white flex flex-col border-r border-neutral-700">
            <div className="h-16 flex items-center justify-center text-2xl font-bold border-b border-neutral-700">
                Police Portal
            </div>
            <nav className="flex-1 px-4 py-4 space-y-2">
                {navItems.map(item => {
                    if (item.adminOnly && user?.role !== 'city_admin') return null;
                    return (
                        <button
                            key={item.key}
                            onClick={() => setActivePage(item.key)}
                            className={`w-full flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                                activePage === item.key 
                                ? 'bg-primary-600 text-white'
                                : 'text-neutral-300 hover:bg-neutral-700 hover:text-white'
                            }`}
                        >
                            <Icon name={item.icon as any} className="w-5 h-5 mr-3" />
                            {item.name}
                        </button>
                    );
                })}
            </nav>
            <div className="px-4 py-4 border-t border-neutral-700">
                 <NavLink to="/police/settings" onClick={() => setActivePage('settings')} className={`w-full flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    activePage === 'settings' 
                    ? 'bg-primary-600 text-white'
                    : 'text-neutral-300 hover:bg-neutral-700 hover:text-white'
                }`}>
                    <Icon name="settings" className="w-5 h-5 mr-3" />
                    Settings
                </NavLink>
            </div>
        </aside>
    );
}

export const PoliceLayout: React.FC<{children: React.ReactNode, activePage: string, setActivePage: (page: string) => void}> = ({ children, activePage, setActivePage }) => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <div className="h-screen flex bg-neutral-800">
            <Sidebar activePage={activePage} setActivePage={setActivePage} />
            <div className="flex-1 flex flex-col overflow-hidden">
                <header className="h-16 bg-neutral-900 border-b border-neutral-700 flex items-center justify-between px-6">
                    <div className="flex items-center">
                        <span className="font-semibold text-neutral-100">Role: <span className="text-primary-400 capitalize">{user?.role.replace('_', ' ')}</span></span>
                        <span className="mx-4 text-neutral-600">|</span>
                        <span className="font-semibold text-neutral-100">Region: <span className="text-primary-400">{user?.region}</span></span>
                    </div>
                    <button onClick={handleLogout} className="flex items-center text-sm font-medium text-neutral-300 hover:text-primary-400">
                        <Icon name="log-out" className="w-5 h-5 mr-2" />
                        Sign Out
                    </button>
                </header>
                <main className="flex-1 overflow-y-auto p-6 bg-neutral-900">
                    {children}
                </main>
            </div>
        </div>
    );
};