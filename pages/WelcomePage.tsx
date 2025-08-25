
import React from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../components/Common';

const WelcomePage: React.FC = () => {
  return (
    <div className="min-h-screen bg-neutral-900 flex flex-col items-center justify-center p-4">
      <header className="text-center mb-12">
        <div className="flex items-center justify-center space-x-4 mb-4">
          <div className="bg-primary-600 p-4 rounded-xl shadow-lg">
            <Icon name="shield" className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-neutral-100 tracking-tight">
            Pune Public Safety Platform
          </h1>
        </div>
        <p className="text-lg md:text-xl text-neutral-300 mt-2">
          Your central hub for crime data, alerts, and community safety insights.
        </p>
      </header>
      
      <main className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl w-full">
        <Link to="/public/login" className="group block p-8 bg-neutral-800 rounded-2xl border border-neutral-700 hover:border-primary-500 transition-all duration-300 text-center transform hover:-translate-y-1 hover:shadow-2xl hover:shadow-primary-600/10">
          <div className="flex justify-center mb-4">
            <div className="bg-primary-900/50 p-4 rounded-full">
              <Icon name="users" className="h-10 w-10 text-primary-400" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-neutral-100 mb-2">Public Portal</h2>
          <p className="text-neutral-300">
            View regional crime statistics, safety alerts, and community feedback.
          </p>
          <span className="mt-6 inline-flex items-center px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg group-hover:bg-primary-700 transition-colors">
            Enter Portal
            <Icon name="chevrons-right" className="w-5 h-5 ml-2" />
          </span>
        </Link>
        
        <Link to="/police/login" className="group block p-8 bg-neutral-800 rounded-2xl border border-neutral-700 hover:border-neutral-500 transition-all duration-300 text-center transform hover:-translate-y-1 hover:shadow-2xl hover:shadow-neutral-500/10">
          <div className="flex justify-center mb-4">
             <div className="bg-neutral-700 p-4 rounded-full">
              <Icon name="shield" className="h-10 w-10 text-neutral-200" />
            </div>
          </div>
          <h2 className="text-2xl font-bold text-neutral-100 mb-2">Police Dashboard</h2>
          <p className="text-neutral-300">
            Access secure tools for managing alerts, records, and operational data.
          </p>
           <span className="mt-6 inline-flex items-center px-4 py-2 bg-neutral-600 text-white font-semibold rounded-lg group-hover:bg-neutral-500 transition-colors">
            Official Login
            <Icon name="log-out" className="w-5 h-5 ml-2" />
          </span>
        </Link>
      </main>
       <footer className="text-center mt-12 text-neutral-500 text-sm">
            <p>&copy; {new Date().getFullYear()} Pune City Police. For authorized use only.</p>
        </footer>
    </div>
  );
};

export default WelcomePage;