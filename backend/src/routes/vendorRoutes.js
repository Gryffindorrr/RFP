const express = require('express');
const router = express.Router();
const vendorController = require('../controllers/vendorController');

// Create vendor
router.post('/', vendorController.createVendor);

// Get all vendors
router.get('/', vendorController.getAllVendors);

// Get vendor by ID
router.get('/:id', vendorController.getVendorById);

// Update vendor
router.put('/:id', vendorController.updateVendor);

// Delete vendor
router.delete('/:id', vendorController.deleteVendor);

// Update vendor rating
router.patch('/:id/rating', vendorController.updateVendorRating);

module.exports = router;
