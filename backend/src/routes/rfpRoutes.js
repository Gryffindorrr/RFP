const express = require('express');
const router = express.Router();
const rfpController = require('../controllers/rfpController');

// Create RFP from natural language
router.post('/create-from-description', rfpController.createRFPFromDescription);

// Get all RFPs
router.get('/', rfpController.getAllRFPs);

// Get RFP by ID
router.get('/:id', rfpController.getRFPById);

// Update RFP
router.put('/:id', rfpController.updateRFP);

// Delete RFP
router.delete('/:id', rfpController.deleteRFP);

// Add vendors to RFP
router.post('/:id/vendors', rfpController.addVendorsToRFP);

// Update RFP status
router.patch('/:id/status', rfpController.updateRFPStatus);

module.exports = router;
