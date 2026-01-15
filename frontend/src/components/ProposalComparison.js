import React, { useState, useEffect } from 'react';
import { proposalService, rfpService } from '../services/api';

export default function ProposalComparison() {
  const [rfps, setRFPs] = useState([]);
  const [selectedRFP, setSelectedRFP] = useState('');
  const [proposals, setProposals] = useState([]);
  const [comparison, setComparison] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadRFPs();
  }, []);

  const loadRFPs = async () => {
    try {
      const data = await rfpService.getAllRFPs();
      setRFPs(data);
    } catch (err) {
      setError('Failed to load RFPs');
    }
  };

  const handleRFPSelect = async (rfpId) => {
    setSelectedRFP(rfpId);
    setProposals([]);
    setComparison(null);
    setLoading(true);
    setError('');

    try {
      const data = await proposalService.getProposalsByRFP(rfpId);
      setProposals(data);
    } catch (err) {
      setError('Failed to load proposals');
    } finally {
      setLoading(false);
    }
  };

  const handleCompareProposals = async () => {
    if (proposals.length < 2) {
      setError('Need at least 2 proposals to compare');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await proposalService.compareProposals(selectedRFP);
      setComparison(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to compare proposals');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h2 className="text-3xl font-bold mb-6">Proposal Comparison & Evaluation</h2>

      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h3 className="text-xl font-semibold mb-4">Select RFP to Compare</h3>
        <select
          value={selectedRFP}
          onChange={(e) => handleRFPSelect(e.target.value)}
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

      {proposals.length > 0 && (
        <>
          <div className="bg-white rounded-lg shadow-md p-6 mb-6">
            <h3 className="text-xl font-semibold mb-4">
              Proposals Received ({proposals.length})
            </h3>

            <div className="space-y-4">
              {proposals.map((proposal) => (
                <div
                  key={proposal._id}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-semibold text-lg">
                        {proposal.vendorId.name}
                      </h4>
                      <p className="text-gray-600 text-sm">
                        Received: {new Date(proposal.email.receivedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      {proposal.score && (
                        <div className="text-2xl font-bold text-blue-600">
                          {Math.round(proposal.score.overallScore)}%
                        </div>
                      )}
                      <p className="text-sm text-gray-600">Overall Score</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 mb-3">
                    <div>
                      <p className="text-sm text-gray-600">Price</p>
                      <p className="font-semibold">
                        ${proposal.parsedData.price || 'N/A'}{' '}
                        {proposal.parsedData.currency}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Delivery</p>
                      <p className="font-semibold">
                        {proposal.parsedData.deliveryDate
                          ? new Date(proposal.parsedData.deliveryDate).toLocaleDateString()
                          : 'Not specified'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Terms</p>
                      <p className="font-semibold">
                        {proposal.parsedData.paymentTerms || 'N/A'}
                      </p>
                    </div>
                  </div>

                  {proposal.aiEvaluation && (
                    <div className="bg-blue-50 p-3 rounded">
                      <p className="text-sm text-gray-700">
                        <strong>AI Assessment:</strong> {proposal.aiEvaluation.summary}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <button
              onClick={handleCompareProposals}
              disabled={loading || proposals.length < 2}
              className="mt-6 bg-purple-600 text-white px-6 py-2 rounded-lg hover:bg-purple-700 disabled:bg-gray-400"
            >
              {loading ? 'Comparing...' : 'Generate AI Comparison'}
            </button>
          </div>
        </>
      )}

      {comparison && (
        <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg shadow-md p-6">
          <h3 className="text-2xl font-bold mb-4">AI-Powered Recommendation</h3>

          {comparison.comparison && (
            <div className="space-y-6">
              {comparison.comparison.overallRecommendation && (
                <div className="bg-white p-4 rounded-lg border-2 border-green-500">
                  <h4 className="font-semibold text-green-700 mb-2">
                    Recommendation
                  </h4>
                  <p className="text-gray-700">
                    {comparison.comparison.overallRecommendation}
                  </p>
                </div>
              )}

              {comparison.comparison.scoringBreakdown && (
                <div className="bg-white p-4 rounded-lg">
                  <h4 className="font-semibold mb-3">Scoring Breakdown</h4>
                  <div className="space-y-2">
                    {Object.entries(comparison.comparison.scoringBreakdown).map(
                      ([vendor, score]) => (
                        <div
                          key={vendor}
                          className="flex justify-between items-center"
                        >
                          <span className="font-medium">{vendor}</span>
                          <div className="flex items-center gap-2">
                            <div className="bg-gray-200 rounded-full h-2 w-32">
                              <div
                                className="bg-blue-600 h-2 rounded-full"
                                style={{
                                  width: `${Math.min(score * 10, 100)}%`,
                                }}
                              />
                            </div>
                            <span className="font-semibold">{score}</span>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {comparison.comparison.proVsConAnalysis && (
                <div className="bg-white p-4 rounded-lg">
                  <h4 className="font-semibold mb-3">Pros vs Cons Analysis</h4>
                  <div className="space-y-4">
                    {Object.entries(comparison.comparison.proVsConAnalysis).map(
                      ([vendor, analysis]) => (
                        <div key={vendor} className="border-l-4 border-blue-500 pl-4">
                          <h5 className="font-medium text-lg mb-2">{vendor}</h5>
                          {analysis.pros && (
                            <div className="mb-2">
                              <p className="text-sm text-green-700 font-medium">
                                ✓ Strengths:
                              </p>
                              <ul className="text-sm text-gray-700 ml-4">
                                {analysis.pros.map((pro, idx) => (
                                  <li key={idx}>• {pro}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {analysis.cons && (
                            <div>
                              <p className="text-sm text-red-700 font-medium">
                                ✗ Concerns:
                              </p>
                              <ul className="text-sm text-gray-700 ml-4">
                                {analysis.cons.map((con, idx) => (
                                  <li key={idx}>• {con}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

              {comparison.comparison.riskFactors && (
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                  <h4 className="font-semibold text-yellow-800 mb-2">
                    Risk Factors to Consider
                  </h4>
                  <ul className="text-sm text-gray-700 space-y-1">
                    {comparison.comparison.riskFactors.map((risk, idx) => (
                      <li key={idx}>⚠️ {risk}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
