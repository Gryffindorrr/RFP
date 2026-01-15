const { Configuration, OpenAIApi } = require('openai');

const configuration = new Configuration({
  apiKey: process.env.OPENAI_API_KEY,
});

const openai = new OpenAIApi(configuration);

// Parse natural language RFP description into structured format
async function parseRFPDescription(description) {
  const prompt = `You are an expert procurement specialist. Parse the following procurement need description and extract a structured RFP:

Description: "${description}"

Extract and return JSON with these fields:
- title: RFP title
- items: array of items to procure (each with name, quantity, specifications)
- budget: budget amount and currency
- deadline: deadline date if mentioned
- paymentTerms: payment terms if mentioned
- deliveryRequirements: delivery requirements
- warranty: warranty requirements
- additionalRequirements: any other requirements

Return ONLY valid JSON, no other text.`;

  try {
    const response = await openai.createChatCompletion({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    });

    const content = response.data.choices[0].message.content;
    const parsed = JSON.parse(content);
    return parsed;
  } catch (error) {
    console.error('Error parsing RFP description:', error);
    throw error;
  }
}

// Parse vendor response email into structured proposal data
async function parseVendorResponse(emailBody, rfpDetails) {
  const prompt = `You are an expert at parsing vendor proposals. Extract key information from this vendor response.

RFP Details:
${JSON.stringify(rfpDetails, null, 2)}

Vendor Response:
${emailBody}

Extract and return JSON with these fields:
- price: quoted price (number)
- currency: currency code
- paymentTerms: proposed payment terms
- deliveryDate: proposed delivery date
- warranty: warranty offered
- features: array of key features/benefits mentioned
- specifications: object of specific specifications matching RFP items
- completenessScore: 0-100 rating of how complete the response is
- notes: any important notes

Return ONLY valid JSON, no other text.`;

  try {
    const response = await openai.createChatCompletion({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    });

    const content = response.data.choices[0].message.content;
    const parsed = JSON.parse(content);
    return parsed;
  } catch (error) {
    console.error('Error parsing vendor response:', error);
    throw error;
  }
}

// Generate AI-assisted comparison and recommendation
async function generateProposalComparison(rfpDetails, proposals) {
  const proposalSummary = proposals.map(p => ({
    vendor: p.vendor.name,
    price: p.parsedData.price,
    currency: p.parsedData.currency,
    paymentTerms: p.parsedData.paymentTerms,
    deliveryDate: p.parsedData.deliveryDate,
    warranty: p.parsedData.warranty,
    completenessScore: p.score.completenessScore,
  }));

  const prompt = `You are an expert procurement consultant. Analyze these vendor proposals for the following RFP and provide a recommendation.

RFP Requirements:
${JSON.stringify(rfpDetails, null, 2)}

Vendor Proposals:
${JSON.stringify(proposalSummary, null, 2)}

Provide analysis as JSON with:
- overallRecommendation: which vendor to choose and why
- scoringBreakdown: object with vendor names and their overall scores
- proVsConAnalysis: object analyzing pros and cons for each vendor
- riskFactors: array of risk factors to consider
- nextSteps: recommended next steps
- alternativeConsiderations: other options if the top choice falls through

Return ONLY valid JSON, no other text.`;

  try {
    const response = await openai.createChatCompletion({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
    });

    const content = response.data.choices[0].message.content;
    const parsed = JSON.parse(content);
    return parsed;
  } catch (error) {
    console.error('Error generating proposal comparison:', error);
    throw error;
  }
}

module.exports = {
  parseRFPDescription,
  parseVendorResponse,
  generateProposalComparison,
};
