const Proposal = require('../models/Proposal');
const RFP = require('../models/RFP');
const Vendor = require('../models/Vendor');
const aiService = require('../services/aiService');

// Create proposal from email
exports.createProposalFromEmail = async (req, res) => {
  try {
    const { rfpId, vendorId, emailData } = req.body;

    if (!rfpId || !vendorId || !emailData) {
      return res.status(400).json({ error: 'RFP ID, Vendor ID, and email data are required' });
    }

    // Verify RFP and Vendor exist
    const rfp = await RFP.findById(rfpId);
    const vendor = await Vendor.findById(vendorId);

    if (!rfp || !vendor) {
      return res.status(404).json({ error: 'RFP or Vendor not found' });
    }

    // Parse vendor response using AI
    const parsedData = await aiService.parseVendorResponse(
      emailData.body,
      rfp
    );

    // Create proposal
    const proposal = new Proposal({
      rfpId: rfpId,
      vendorId: vendorId,
      email: {
        from: emailData.from,
        to: emailData.to,
        subject: emailData.subject,
        body: emailData.body,
        receivedAt: new Date(),
      },
      parsedData: parsedData,
      status: 'parsed',
    });

    // Calculate scores
    proposal.score = {
      completenessScore: parsedData.completenessScore || 0,
      priceScore: calculatePriceScore(parsedData.price, rfp.budget),
      termsScore: calculateTermsScore(parsedData, rfp),
      overallScore: 0, // Will be calculated after
    };

    proposal.score.overallScore =
      (proposal.score.completenessScore * 0.4 +
        proposal.score.priceScore * 0.4 +
        proposal.score.termsScore * 0.2) /
      3;

    await proposal.save();

    res.status(201).json({
      success: true,
      proposal: proposal,
      parsed: parsedData,
    });
  } catch (error) {
    console.error('Error creating proposal:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get all proposals for an RFP
exports.getProposalsByRFP = async (req, res) => {
  try {
    const { rfpId } = req.params;

    const proposals = await Proposal.find({ rfpId: rfpId })
      .populate('vendorId')
      .populate('rfpId');

    res.json(proposals);
  } catch (error) {
    console.error('Error fetching proposals:', error);
    res.status(500).json({ error: error.message });
  }
};

// Get proposal by ID
exports.getProposalById = async (req, res) => {
  try {
    const proposal = await Proposal.findById(req.params.id)
      .populate('vendorId')
      .populate('rfpId');

    if (!proposal) {
      return res.status(404).json({ error: 'Proposal not found' });
    }

    res.json(proposal);
  } catch (error) {
    console.error('Error fetching proposal:', error);
    res.status(500).json({ error: error.message });
  }
};

// Generate AI evaluation for a proposal
exports.generateProposalEvaluation = async (req, res) => {
  try {
    const { id } = req.params;

    const proposal = await Proposal.findById(id)
      .populate('vendorId')
      .populate('rfpId');

    if (!proposal) {
      return res.status(404).json({ error: 'Proposal not found' });
    }

    // Generate AI evaluation summary
    const prompt = `Evaluate this vendor proposal for an RFP:
    
RFP: ${proposal.rfpId.title}
Description: ${proposal.rfpId.description}

Vendor: ${proposal.vendorId.name}

Proposal Details:
- Price: ${proposal.parsedData.price} ${proposal.parsedData.currency}
- Payment Terms: ${proposal.parsedData.paymentTerms}
- Delivery Date: ${proposal.parsedData.deliveryDate}
- Warranty: ${proposal.parsedData.warranty}
- Features: ${proposal.parsedData.features.join(', ')}

Provide evaluation as JSON with:
- summary: brief summary of the proposal
- strengths: array of key strengths
- weaknesses: array of concerns
- recommendation: whether to accept/reject and why`;

    const response = await aiService.generateProposalComparison(
      proposal.rfpId,
      [proposal]
    );

    proposal.aiEvaluation = {
      summary: response.overallRecommendation,
      strengths: response.proVsConAnalysis[proposal.vendorId.name]?.pros || [],
      weaknesses: response.proVsConAnalysis[proposal.vendorId.name]?.cons || [],
      recommendation: response.overallRecommendation,
    };

    proposal.status = 'evaluated';
    await proposal.save();

    res.json({
      success: true,
      proposal: proposal,
    });
  } catch (error) {
    console.error('Error generating evaluation:', error);
    res.status(500).json({ error: error.message });
  }
};

// Compare multiple proposals
exports.compareProposals = async (req, res) => {
  try {
    const { rfpId } = req.params;

    const rfp = await RFP.findById(rfpId);
    const proposals = await Proposal.find({ rfpId: rfpId })
      .populate('vendorId');

    if (proposals.length === 0) {
      return res.status(400).json({ error: 'No proposals found for this RFP' });
    }

    // Generate comparison using AI
    const comparison = await aiService.generateProposalComparison(rfp, proposals);

    res.json({
      success: true,
      comparison: comparison,
      proposals: proposals.map(p => ({
        vendor: p.vendorId.name,
        price: p.parsedData.price,
        score: p.score.overallScore,
      })),
    });
  } catch (error) {
    console.error('Error comparing proposals:', error);
    res.status(500).json({ error: error.message });
  }
};

// Helper function to calculate price score
function calculatePriceScore(price, budget) {
  if (!price || !budget || !budget.amount) {
    return 50;
  }

  const ratio = price / budget.amount;
  if (ratio <= 1) {
    return 100;
  } else if (ratio <= 1.1) {
    return 90;
  } else if (ratio <= 1.2) {
    return 80;
  } else if (ratio <= 1.5) {
    return 60;
  } else {
    return 40;
  }
}

// Helper function to calculate terms score
function calculateTermsScore(parsedData, rfp) {
  let score = 50;

  if (
    parsedData.deliveryDate &&
    new Date(parsedData.deliveryDate) <= new Date(rfp.deadline)
  ) {
    score += 20;
  }

  if (parsedData.paymentTerms && parsedData.paymentTerms.includes('30')) {
    score += 15;
  }

  if (parsedData.warranty) {
    score += 15;
  }

  return Math.min(score, 100);
}
