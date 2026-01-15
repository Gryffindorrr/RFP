import React, { useState } from 'react';
import { rfpService } from '../services/api';

export default function CreateRFP({ onRFPCreated }) {
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [parsedData, setParsedData] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setParsedData(null);

    try {
      const result = await rfpService.createFromDescription(description);
      setParsedData(result.parsed);
      if (onRFPCreated) {
        onRFPCreated(result.rfp);
      }
      setDescription('');
    } catch (err) {
      setError(err.response?.data?.error || 'Error creating RFP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-3xl font-bold mb-6">Create RFP from Natural Language</h2>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-6 mb-6">
        <div className="mb-4">
          <label className="block text-gray-700 font-semibold mb-2">
            Describe your procurement needs:
          </label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="E.g., I need to procure laptops and monitors for our new office. Budget is $50,000 total. Need delivery within 30 days..."
            className="w-full h-48 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
        >
          {loading ? 'Creating RFP...' : 'Create RFP'}
        </button>
      </form>

      {parsedData && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h3 className="text-2xl font-semibold mb-4 text-green-800">RFP Created Successfully!</h3>

          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-gray-700">Title:</h4>
              <p className="text-gray-600">{parsedData.title}</p>
            </div>

            {parsedData.items && parsedData.items.length > 0 && (
              <div>
                <h4 className="font-semibold text-gray-700">Items:</h4>
                <ul className="list-disc list-inside space-y-1">
                  {parsedData.items.map((item, idx) => (
                    <li key={idx} className="text-gray-600">
                      {item.quantity}x {item.name} - {item.specifications}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {parsedData.budget && (
              <div>
                <h4 className="font-semibold text-gray-700">Budget:</h4>
                <p className="text-gray-600">
                  ${parsedData.budget.amount} {parsedData.budget.currency}
                </p>
              </div>
            )}

            {parsedData.deadline && (
              <div>
                <h4 className="font-semibold text-gray-700">Deadline:</h4>
                <p className="text-gray-600">{parsedData.deadline}</p>
              </div>
            )}

            {parsedData.paymentTerms && (
              <div>
                <h4 className="font-semibold text-gray-700">Payment Terms:</h4>
                <p className="text-gray-600">{parsedData.paymentTerms}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
