const express = require('express');
const router = express.Router();
const proposalController = require('../controllers/proposalController');

// Create proposal from email
router.post('/create-from-email', proposalController.createProposalFromEmail);

// Get proposals by RFP
router.get('/rfp/:rfpId', proposalController.getProposalsByRFP);

// Get proposal by ID
router.get('/:id', proposalController.getProposalById);

// Generate evaluation for proposal
router.post('/:id/evaluate', proposalController.generateProposalEvaluation);

// Compare proposals for an RFP
router.get('/:rfpId/compare', proposalController.compareProposals);

module.exports = router;
