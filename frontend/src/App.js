import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import CreateRFP from './components/CreateRFP';
import VendorManagement from './components/VendorManagement';
import ProposalComparison from './components/ProposalComparison';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('create-rfp');

  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        {/* Header */}
        <header className="bg-blue-600 text-white py-6 shadow-lg">
          <div className="max-w-7xl mx-auto px-6">
            <h1 className="text-3xl font-bold">AI-Powered RFP Management System</h1>
            <p className="text-blue-100 mt-2">Streamline your procurement workflow</p>
          </div>
        </header>

        {/* Navigation */}
        <nav className="bg-white shadow-md">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex space-x-8 py-4">
              <Link
                to="/"
                onClick={() => setActiveTab('create-rfp')}
                className={`py-2 px-4 rounded-lg font-medium transition ${
                  activeTab === 'create-rfp'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                Create RFP
              </Link>
              <Link
                to="/vendors"
                onClick={() => setActiveTab('vendors')}
                className={`py-2 px-4 rounded-lg font-medium transition ${
                  activeTab === 'vendors'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                Vendors
              </Link>
              <Link
                to="/compare"
                onClick={() => setActiveTab('compare')}
                className={`py-2 px-4 rounded-lg font-medium transition ${
                  activeTab === 'compare'
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                Compare Proposals
              </Link>
            </div>
          </div>
        </nav>

        {/* Main Content */}
        <main className="py-8">
          <Routes>
            <Route path="/" element={<CreateRFP />} />
            <Route path="/vendors" element={<VendorManagement />} />
            <Route path="/compare" element={<ProposalComparison />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="bg-gray-800 text-gray-300 py-8 mt-12">
          <div className="max-w-7xl mx-auto px-6 text-center">
            <p>&copy; 2026 AI-Powered RFP Management System. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
