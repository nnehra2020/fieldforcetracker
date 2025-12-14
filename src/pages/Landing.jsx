import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Users, Building2, Clock, CheckCircle2, ArrowRight, Plus } from "lucide-react";
import Header from "@/components/Header.jsx";
import { useSupabase } from '../context/SupabaseContext.jsx';

const NavigationCard = ({ to, icon: Icon, title, description, tags, actionText, colorScheme }) => {
  const colorClasses = {
    emerald: { bg: 'bg-emerald-100', hover: 'hover:bg-emerald-200', text: 'text-emerald-600', border: 'hover:border-emerald-300', tag: 'bg-emerald-50 text-emerald-700' },
    blue: { bg: 'bg-blue-100', hover: 'hover:bg-blue-200', text: 'text-blue-600', border: 'hover:border-blue-300', tag: 'bg-blue-50 text-blue-700' },
    purple: { bg: 'bg-purple-100', hover: 'hover:bg-purple-200', text: 'text-purple-600', border: 'hover:border-purple-300', tag: 'bg-purple-50 text-purple-700' },
    orange: { bg: 'bg-orange-100', hover: 'hover:bg-orange-200', text: 'text-orange-600', border: 'hover:border-orange-300', tag: 'bg-orange-50 text-orange-700' },
    green: { bg: 'bg-green-100', hover: 'hover:bg-green-200', text: 'text-green-600', border: 'hover:border-green-300', tag: 'bg-green-50 text-green-700' }
  };
  const colors = colorClasses[colorScheme];
  
  return (
    <Link to={to} className="group">
      <div className={`bg-white border border-gray-200 rounded-2xl p-8 hover:shadow-lg transition-all duration-300 ${colors.border}`}>
        <div className="text-center">
          <div className={`w-14 h-14 ${colors.bg} rounded-2xl flex items-center justify-center mx-auto mb-6 group-${colors.hover} transition-colors`}>
            <Icon className={`w-7 h-7 ${colors.text}`} />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-3">{title}</h3>
          <p className="text-gray-600 mb-6">{description}</p>
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {tags.map((tag, index) => (
              <span key={index} className={`px-3 py-1 ${colors.tag} rounded-lg text-sm`}>{tag}</span>
            ))}
          </div>
          <div className={`flex items-center justify-center ${colors.text} group-hover:${colors.text.replace('600', '700')}`}>
            <span className="text-sm font-medium mr-2">{actionText}</span>
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default function Landing() {
  const { user } = useSupabase();
  
  return (
    <div className="min-h-screen bg-white">
      <Header />
      
      {/* Hero Section */}
      <div className="relative">
        <div className="max-w-7xl mx-auto px-6 py-20">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-8">
              <MapPin className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-5xl font-bold text-gray-900 mb-6">
              AutoRobotics <span className="text-blue-600">Field Tracker</span>
            </h1>
            <p className="text-xl text-gray-600 mb-12 max-w-3xl mx-auto">
              Enterprise-grade field operations management with AI-powered location verification and real-time team monitoring
            </p>
            
            {/* Feature Pills */}
            <div className="flex flex-wrap justify-center gap-3 mb-16">
              <span className="px-4 py-2 bg-green-50 text-green-700 rounded-full text-sm font-medium border border-green-200">
                ✓ 100% Fraud Prevention
              </span>
              <span className="px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium border border-blue-200">
                ⚡ Real-time Tracking
              </span>
              <span className="px-4 py-2 bg-purple-50 text-purple-700 rounded-full text-sm font-medium border border-purple-200">
                📱 Mobile-First Design
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="max-w-7xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {user?.role !== 'admin' && (
            <NavigationCard
              to="/employee-dashboard"
              icon={CheckCircle2}
              title="Sales Executive"
              description="Check-in, log visits, track activities with GPS verification"
              tags={['Attendance', 'Visits', 'GPS']}
              actionText="Open Portal"
              colorScheme="emerald"
            />
          )}

          {user?.role === 'admin' && (
            <NavigationCard
              to="/team-dashboard"
              icon={Users}
              title="Admin Dashboard"
              description="Monitor team performance, detect fraud, view analytics"
              tags={['Team View', 'Reports', 'Analytics']}
              actionText="Open Dashboard"
              colorScheme="blue"
            />
          )}

          <NavigationCard
            to="/customers"
            icon={Building2}
            title="Automotive Clients"
            description="Manufacturing plants, assembly units, R&D centers"
            tags={['Contacts', 'Locations']}
            actionText="View Clients"
            colorScheme="purple"
          />

          {user?.role !== 'admin' && (
            <NavigationCard
              to="/my-visits"
              icon={Clock}
              title="Visit History"
              description="Review past visits, track progress, analyze patterns"
              tags={['Timeline', 'Analytics']}
              actionText="View History"
              colorScheme="orange"
            />
          )}

          {user?.role !== 'admin' && (
            <NavigationCard
              to="/add-client"
              icon={Plus}
              title="Add New Client"
              description="Register new automotive clients with location details"
              tags={['GPS Location', 'Contact Info']}
              actionText="Add Client"
              colorScheme="green"
            />
          )}

        </div>
        
        {/* Primary CTA */}
        <div className="text-center mt-12">
          {user?.role === 'admin' ? (
            <Link to="/team-dashboard">
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-colors shadow-lg hover:shadow-xl">
                <Users className="w-5 h-5 inline mr-2" />
                Open Team Dashboard
              </button>
            </Link>
          ) : (
            <Link to="/new-visit">
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-colors shadow-lg hover:shadow-xl">
                <MapPin className="w-5 h-5 inline mr-2" />
                Log New Visit
              </button>
            </Link>
          )}
        </div>
      </div>
      
      {/* Floating Action Button */}
      {user?.role !== 'admin' && (
        <Link to="/new-visit">
          <div className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg z-50 flex items-center justify-center text-white bg-blue-600 hover:bg-blue-700 transition-all duration-200 hover:scale-105">
            <MapPin className="w-6 h-6" />
          </div>
        </Link>
      )}
      
      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <p className="text-gray-600 mb-4">Enterprise field team tracking for automotive industry</p>
          <div className="flex justify-center gap-8 text-sm text-gray-500">
            <span>Real-time GPS Tracking</span>
            <span>•</span>
            <span>AI Fraud Detection</span>
            <span>•</span>
            <span>Mobile-First Design</span>
          </div>
        </div>
      </footer>
    </div>
  );
}