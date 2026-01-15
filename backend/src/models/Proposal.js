const mongoose = require('mongoose');

const proposalSchema = new mongoose.Schema({
  rfpId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'RFP',
    required: true,
  },
  vendorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vendor',
    required: true,
  },
  email: {
    from: String,
    to: String,
    subject: String,
    body: String,
    receivedAt: Date,
  },
  parsedData: {
    price: Number,
    currency: { type: String, default: 'USD' },
    paymentTerms: String,
    deliveryDate: Date,
    warranty: String,
    features: Array,
    specifications: Object,
    rawText: String,
  },
  score: {
    priceScore: Number,
    completenessScore: Number,
    termsScore: Number,
    overallScore: Number,
  },
  aiEvaluation: {
    summary: String,
    strengths: [String],
    weaknesses: [String],
    recommendation: String,
    comparisonRanking: Number,
  },
  status: {
    type: String,
    enum: ['received', 'parsed', 'evaluated', 'rejected'],
    default: 'received',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Proposal', proposalSchema);
