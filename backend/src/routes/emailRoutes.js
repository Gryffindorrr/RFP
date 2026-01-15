const express = require('express');
const router = express.Router();
const emailService = require('../services/emailService');
const RFP = require('../models/RFP');
const Vendor = require('../models/Vendor');

// Send RFP to vendors
router.post('/send-rfp', async (req, res) => {
  try {
    const { rfpId, vendorIds } = req.body;

    const rfp = await RFP.findById(rfpId);
    if (!rfp) {
      return res.status(404).json({ error: 'RFP not found' });
    }

    const vendors = await Vendor.find({ _id: { $in: vendorIds } });
    if (vendors.length === 0) {
      return res.status(404).json({ error: 'Vendors not found' });
    }

    const results = [];
    for (const vendor of vendors) {
      try {
        const result = await emailService.sendRFP(vendor, rfp, rfp.description);
        results.push({
          vendor: vendor.name,
          success: true,
          messageId: result.messageId,
        });
      } catch (error) {
        results.push({
          vendor: vendor.name,
          success: false,
          error: error.message,
        });
      }
    }

    // Update RFP status
    rfp.status = 'sent';
    rfp.updatedAt = new Date();
    await rfp.save();

    res.json({
      success: true,
      results: results,
    });
  } catch (error) {
    console.error('Error sending RFP:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get email status
router.get('/status', (req, res) => {
  res.json({
    emailService: 'configured',
    smtpServer: process.env.SMTP_HOST,
    imapServer: process.env.IMAP_HOST,
  });
});

module.exports = router;
