const mongoose = require('mongoose');

const rfpSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  requirements: {
    type: Array,
    default: [],
  },
  budget: {
    amount: Number,
    currency: { type: String, default: 'USD' },
  },
  deadline: Date,
  items: [{
    name: String,
    quantity: Number,
    specifications: String,
  }],
  paymentTerms: String,
  deliveryRequirements: String,
  warranty: String,
  vendors: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Vendor',
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  status: {
    type: String,
    enum: ['draft', 'sent', 'in_review', 'closed'],
    default: 'draft',
  },
});

module.exports = mongoose.model('RFP', rfpSchema);
