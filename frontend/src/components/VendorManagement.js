import React, { useState, useEffect } from 'react';
import { vendorService, rfpService, emailService } from '../services/api';

export default function VendorManagement() {
  const [vendors, setVendors] = useState([]);
  const [rfps, setRFPs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedVendors, setSelectedVendors] = useState([]);
  const [selectedRFP, setSelectedRFP] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    contactPerson: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    website: '',
  });

  useEffect(() => {
    loadVendors();
    loadRFPs();
  }, []);

  const loadVendors = async () => {
    try {
      const data = await vendorService.getAllVendors();
      setVendors(data);
    } catch (err) {
      setError('Failed to load vendors');
    }
  };

  const loadRFPs = async () => {
    try {
      const data = await rfpService.getAllRFPs();
      setRFPs(data);
    } catch (err) {
      setError('Failed to load RFPs');
    }
  };

  const handleAddVendor = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await vendorService.createVendor(formData);
      setSuccess('Vendor created successfully');
      setFormData({
        name: '',
        email: '',
        phone: '',
        contactPerson: '',
        address: '',
        city: '',
        state: '',
        zipCode: '',
        country: '',
        website: '',
      });
      setShowForm(false);
      loadVendors();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create vendor');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteVendor = async (id) => {
    if (window.confirm('Are you sure you want to delete this vendor?')) {
      try {
        await vendorService.deleteVendor(id);
        setSuccess('Vendor deleted');
        loadVendors();
      } catch (err) {
        setError('Failed to delete vendor');
      }
    }
  };

  const handleToggleVendor = (vendorId) => {
    setSelectedVendors((prev) =>
      prev.includes(vendorId)
        ? prev.filter((id) => id !== vendorId)
        : [...prev, vendorId]
    );
  };

  const handleSendRFP = async () => {
    if (!selectedRFP) {
      setError('Please select an RFP');
      return;
    }

    if (selectedVendors.length === 0) {
      setError('Please select at least one vendor');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await emailService.sendRFP(selectedRFP, selectedVendors);
      setSuccess('RFP sent to selected vendors');
      setSelectedVendors([]);
      setSelectedRFP('');
      loadRFPs();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send RFP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h2 className="text-3xl font-bold mb-6">Vendor Management</h2>

      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded">
          {success}
        </div>
      )}

      <button
        onClick={() => setShowForm(!showForm)}
        className="mb-6 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
      >
        {showForm ? 'Cancel' : 'Add New Vendor'}
      </button>

      {showForm && (
        <form
          onSubmit={handleAddVendor}
          className="bg-white rounded-lg shadow-md p-6 mb-6"
        >
          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Company Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
              className="p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
              className="p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="tel"
              placeholder="Phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="Contact Person"
              value={formData.contactPerson}
              onChange={(e) =>
                setFormData({ ...formData, contactPerson: e.target.value })
              }
              className="p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="Address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              placeholder="City"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              className="p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-4 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400"
          >
            {loading ? 'Creating...' : 'Create Vendor'}
          </button>
        </form>
      )}

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h3 className="text-xl font-semibold mb-4">Send RFP to Vendors</h3>

        <div className="mb-4">
          <label className="block text-gray-700 font-semibold mb-2">
            Select RFP:
          </label>
          <select
            value={selectedRFP}
            onChange={(e) => setSelectedRFP(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Choose an RFP...</option>
            {rfps.map((rfp) => (
              <option key={rfp._id} value={rfp._id}>
                {rfp.title}
              </option>
            ))}
          </select>
        </div>

        <h4 className="font-semibold mb-3">Select Vendors:</h4>
        <div className="space-y-2 mb-4">
          {vendors.map((vendor) => (
            <label key={vendor._id} className="flex items-center">
              <input
                type="checkbox"
                checked={selectedVendors.includes(vendor._id)}
                onChange={() => handleToggleVendor(vendor._id)}
                className="mr-3"
              />
              <span>
                {vendor.name} ({vendor.email})
              </span>
            </label>
          ))}
        </div>

        <button
          onClick={handleSendRFP}
          disabled={loading || !selectedRFP || selectedVendors.length === 0}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? 'Sending...' : 'Send RFP'}
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-xl font-semibold mb-4">Vendors List</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b-2 border-gray-300">
                <th className="text-left p-3">Name</th>
                <th className="text-left p-3">Email</th>
                <th className="text-left p-3">Phone</th>
                <th className="text-left p-3">Rating</th>
                <th className="text-left p-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {vendors.map((vendor) => (
                <tr key={vendor._id} className="border-b border-gray-200 hover:bg-gray-50">
                  <td className="p-3">{vendor.name}</td>
                  <td className="p-3">{vendor.email}</td>
                  <td className="p-3">{vendor.phone || 'N/A'}</td>
                  <td className="p-3">{'⭐'.repeat(Math.round(vendor.rating))}</td>
                  <td className="p-3">
                    <button
                      onClick={() => handleDeleteVendor(vendor._id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
