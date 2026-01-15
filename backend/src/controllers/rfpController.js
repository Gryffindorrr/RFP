const RFP = require('../models/RFP');
const aiService = require('../services/aiService');

// Create RFP from natural language description
exports.createRFPFromDescription = async (req, res) => {
  try {
    const { description } = req.body;

    if (!description) {
      return res.status(400).json({ error: 'Description is required' });
    }

    // Parse natural language into structured RFP
    const parsedRFP = await aiService.parseRFPDescription(description);

    // Create RFP document
    const rfp = new RFP({
      title: parsedRFP.title,
      description: description,
      requirements: parsedRFP.additionalRequirements || [],
      budget: parsedRFP.budget || {},
      deadline: parsedRFP.deadline,
      items: parsedRFP.items || [],
      paymentTerms: parsedRFP.paymentTerms,
      deliveryRequirements: parsedRFP.deliveryRequirements,
      warranty: parsedRFP.warranty,
    });

    await rfp.save();
    res.json({
      success: true,
      rfp: rfp,
      parsed: parsedRFP,
    });
  } catch (error) {
    console.error('Error creating RFP:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get all RFPs
exports.getAllRFPs = async (req, res) => {
  try {
    const rfps = await RFP.find().populate('vendors');
    res.json(rfps);
  } catch (error) {
    console.error('Error fetching RFPs:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get RFP by ID
exports.getRFPById = async (req, res) => {
  try {
    const rfp = await RFP.findById(req.params.id).populate('vendors');
    if (!rfp) {
      return res.status(404).json({ error: 'RFP not found' });
    }
    res.json(rfp);
  } catch (error) {
    console.error('Error fetching RFP:', error);
    res.status(500).json({ error: error.message });
  }
};

// Update RFP
exports.updateRFP = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const rfp = await RFP.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!rfp) {
      return res.status(404).json({ error: 'RFP not found' });
    }

    res.json({
      success: true,
      rfp: rfp,
    });
  } catch (error) {
    console.error('Error updating RFP:', error);
    res.status(500).json({ error: error.message });
  }
};

// Delete RFP
exports.deleteRFP = async (req, res) => {
  try {
    const rfp = await RFP.findByIdAndDelete(req.params.id);
    if (!rfp) {
      return res.status(404).json({ error: 'RFP not found' });
    }
    res.json({ success: true, message: 'RFP deleted' });
  } catch (error) {
    console.error('Error deleting RFP:', error);
    res.status(500).json({ error: error.message });
  }
};

// Add vendors to RFP
exports.addVendorsToRFP = async (req, res) => {
  try {
    const { id } = req.params;
    const { vendorIds } = req.body;

    const rfp = await RFP.findByIdAndUpdate(
      id,
      { $addToSet: { vendors: { $each: vendorIds } } },
      { new: true }
    ).populate('vendors');

    res.json({
      success: true,
      rfp: rfp,
    });
  } catch (error) {
    console.error('Error adding vendors:', error);
    res.status(500).json({ error: error.message });
  }
};

// Update RFP status
exports.updateRFPStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const validStatuses = ['draft', 'sent', 'in_review', 'closed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const rfp = await RFP.findByIdAndUpdate(
      id,
      { status: status, updatedAt: new Date() },
      { new: true }
    );

    res.json({
      success: true,
      rfp: rfp,
    });
  } catch (error) {
    console.error('Error updating RFP status:', error);
    res.status(500).json({ error: error.message });
  }
};
