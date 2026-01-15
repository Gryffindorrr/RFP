# AI-Powered RFP Management System

A modern web application that streamlines the procurement process by leveraging AI to help users create RFPs, manage vendors, receive and parse vendor responses, and make informed vendor selection decisions.

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Setup](#project-setup)
- [Configuration](#configuration)
- [API Documentation](#api-documentation)
- [Architecture](#architecture)
- [Key Design Decisions](#key-design-decisions)
- [AI Integration](#ai-integration)
- [Email Integration](#email-integration)
- [Running Locally](#running-locally)
- [Assumptions](#assumptions)
- [Known Limitations](#known-limitations)

## Overview

This system addresses the inefficiencies in traditional RFP (Request for Proposal) management by:

1. **Converting natural language into structured RFPs** - Users describe their procurement needs in plain English, and AI transforms this into a structured, reusable RFP format
2. **Managing vendor relationships** - Easy vendor master data management with email integration
3. **Automating vendor response parsing** - Vendor emails with proposals are automatically parsed to extract pricing, terms, and specifications
4. **AI-assisted proposal comparison** - Intelligent comparison and recommendation of vendors based on multiple criteria

## Features

### Completed Features

✅ **RFP Creation from Natural Language**
- Users describe procurement needs in natural language
- OpenAI GPT-3.5 extracts and structures the requirements
- Automatically identifies: items, quantities, budget, deadline, payment terms, warranty requirements

✅ **Vendor Management**
- Create and maintain vendor master data
- Store contact information, address, ratings
- Select vendors for specific RFPs

✅ **Email RFP Distribution**
- Send RFPs to selected vendors via email
- Professional HTML email formatting
- SMTP-based email delivery

✅ **Vendor Response Receiving**
- IMAP-based email monitoring for vendor responses
- Automatic detection of new proposals
- Support for email attachments

✅ **AI-Powered Response Parsing**
- Automatic extraction of pricing from vendor emails
- Parse payment terms, delivery dates, warranty details
- Extract product specifications and features
- Completeness scoring of vendor responses

✅ **Proposal Comparison & Evaluation**
- Side-by-side comparison of vendor proposals
- Multi-factor scoring system:
  - Price score (40% weight)
  - Completeness score (40% weight)
  - Terms score (20% weight)
- AI-generated evaluation summaries
- Strengths and weaknesses analysis
- Vendor recommendation with reasoning

## Tech Stack

### Frontend
- **React 18.2** - UI library
- **React Router 6** - Client-side routing
- **Axios** - HTTP client for API calls
- **Tailwind CSS** - Utility-first CSS framework
- **Create React App** - Build tool

### Backend
- **Node.js** - Runtime environment
- **Express.js 4.18** - Web framework
- **MongoDB 7.0** - NoSQL database (with Mongoose ODM)
- **OpenAI API** - LLM for AI features
- **Nodemailer** - SMTP email sending
- **IMAP** - Email receiving protocol
- **Mailparser** - Email parsing library

### Infrastructure & Services
- **MongoDB Atlas** (or local MongoDB) - Cloud/local database
- **OpenAI** - GPT-3.5 Turbo LLM
- **Gmail/SMTP Provider** - Email service

## Project Setup

### Prerequisites

- Node.js 16+ and npm
- MongoDB (local or Atlas account)
- OpenAI API key
- Gmail account (or other SMTP provider) with app passwords enabled
- Git

### Installation Steps

#### 1. Clone and Setup Backend

```bash
cd RFP_Project/RFP
npm install --prefix backend
```

#### 2. Clone and Setup Frontend

```bash
npm install --prefix frontend
```

#### 3. Configure Environment Variables

Create a `.env` file in the project root based on `.env.example`:

```bash
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# Server
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/rfp-management

# AI
OPENAI_API_KEY=sk-...your-key...

# Email (SMTP - for sending)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Email (IMAP - for receiving)
IMAP_HOST=imap.gmail.com
IMAP_PORT=993
IMAP_USER=your-email@gmail.com
IMAP_PASSWORD=your-app-password
IMAP_TLS=true

# Frontend
REACT_APP_API_URL=http://localhost:5000/api
```

#### 4. Start Services

**Start MongoDB** (if local):
```bash
# Windows
mongod

# Mac/Linux
brew services start mongodb-community
```

**Start Backend**:
```bash
npm run dev --prefix backend
# Server will run on http://localhost:5000
```

**Start Frontend** (in new terminal):
```bash
npm start --prefix frontend
# App will open on http://localhost:3000
```

## Configuration

### Email Setup (Gmail Example)

1. Enable 2-Factor Authentication on Gmail
2. Generate App Password: https://myaccount.google.com/apppasswords
3. Use the app password in `.env` for both SMTP_PASSWORD and IMAP_PASSWORD

### MongoDB Setup

**Local MongoDB**:
```bash
mongod --dbpath /path/to/data
```

**MongoDB Atlas** (Cloud):
```
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/rfp-management
```

### OpenAI Setup

1. Get API key from: https://platform.openai.com/account/api-keys
2. Add to `.env` as `OPENAI_API_KEY`

## API Documentation

### RFP Endpoints

**Create RFP from Natural Language**
```
POST /api/rfps/create-from-description
Body: { description: "I need laptops..." }
Response: { success: true, rfp: {...}, parsed: {...} }
```

**Get All RFPs**
```
GET /api/rfps
Response: [{_id, title, description, budget, ...}]
```

**Get RFP by ID**
```
GET /api/rfps/:id
Response: {_id, title, description, ...}
```

**Update RFP**
```
PUT /api/rfps/:id
Body: {title, budget, ...}
Response: { success: true, rfp: {...} }
```

**Add Vendors to RFP**
```
POST /api/rfps/:id/vendors
Body: { vendorIds: ["vendor1", "vendor2"] }
Response: { success: true, rfp: {...} }
```

**Update RFP Status**
```
PATCH /api/rfps/:id/status
Body: { status: "sent" | "in_review" | "closed" }
Response: { success: true, rfp: {...} }
```

### Vendor Endpoints

**Create Vendor**
```
POST /api/vendors
Body: { name, email, phone, contactPerson, ... }
Response: { success: true, vendor: {...} }
```

**Get All Vendors**
```
GET /api/vendors
Response: [{_id, name, email, ...}]
```

**Update Vendor**
```
PUT /api/vendors/:id
Body: { name, email, ... }
Response: { success: true, vendor: {...} }
```

**Delete Vendor**
```
DELETE /api/vendors/:id
Response: { success: true, message: "Vendor deleted" }
```

### Proposal Endpoints

**Create Proposal from Email**
```
POST /api/proposals/create-from-email
Body: { rfpId, vendorId, emailData: {from, to, subject, body} }
Response: { success: true, proposal: {...}, parsed: {...} }
```

**Get Proposals for RFP**
```
GET /api/proposals/rfp/:rfpId
Response: [{_id, vendorId, parsedData, score, ...}]
```

**Generate Evaluation**
```
POST /api/proposals/:id/evaluate
Response: { success: true, proposal: {...} }
```

**Compare Proposals**
```
GET /api/proposals/:rfpId/compare
Response: { success: true, comparison: {...}, proposals: [...] }
```

### Email Endpoints

**Send RFP to Vendors**
```
POST /api/email/send-rfp
Body: { rfpId, vendorIds: ["id1", "id2"] }
Response: { success: true, results: [{vendor, success, messageId}] }
```

## Architecture

### Database Schema

**RFP Collection**
```javascript
{
  title: String,
  description: String,
  requirements: Array,
  budget: { amount: Number, currency: String },
  deadline: Date,
  items: [{name, quantity, specifications}],
  paymentTerms: String,
  deliveryRequirements: String,
  warranty: String,
  vendors: [ObjectId],
  status: String // draft, sent, in_review, closed
}
```

**Vendor Collection**
```javascript
{
  name: String (unique),
  email: String,
  phone: String,
  contactPerson: String,
  address: String,
  city: String,
  state: String,
  zipCode: String,
  country: String,
  website: String,
  rating: Number
}
```

**Proposal Collection**
```javascript
{
  rfpId: ObjectId,
  vendorId: ObjectId,
  email: { from, to, subject, body, receivedAt },
  parsedData: {
    price: Number,
    currency: String,
    paymentTerms: String,
    deliveryDate: Date,
    warranty: String,
    features: Array,
    specifications: Object
  },
  score: {
    priceScore: Number,
    completenessScore: Number,
    termsScore: Number,
    overallScore: Number
  },
  aiEvaluation: {
    summary: String,
    strengths: Array,
    weaknesses: Array,
    recommendation: String
  }
}
```

## Key Design Decisions

### 1. **AI Model Selection**
- **Choice**: OpenAI GPT-3.5 Turbo
- **Reasoning**: Fast, cost-effective, excellent at natural language understanding and structured data extraction
- **Alternative Considered**: Claude (Anthropic) - offers longer context windows but slower

### 2. **Scoring System**
- **Weights**: Price (40%), Completeness (40%), Terms (20%)
- **Reasoning**: Price and completeness are equally important (most proposals fail on missing details), terms are secondary considerations
- **Flexibility**: Can be adjusted per RFP or use AI-powered scoring

### 3. **Email Implementation**
- **Sending**: Nodemailer + SMTP
- **Receiving**: IMAP with 5-minute polling
- **Reasoning**: SMTP/IMAP are universally supported; polling is simple and works without webhooks
- **Improvement**: Would integrate Gmail API or Outlook API for production for real-time notifications

### 4. **Single-User Design**
- No authentication implemented
- Database operations assume single user context
- **For Production**: Would add multi-tenant support with user authentication

### 5. **Data Model**
- **RFP as central entity** linking vendors and proposals
- Structured data from AI enables consistent comparison
- Attachment support via mailparser (stored as references)

## AI Integration

### 1. **RFP Creation (parseRFPDescription)**
**Prompt Engineering**:
```
You are an expert procurement specialist. Parse the following procurement need description 
and extract a structured RFP with: title, items, budget, deadline, paymentTerms, 
deliveryRequirements, warranty.
```

**Usage**: Frontend captures natural language → Backend calls AI → Returns JSON structure

### 2. **Vendor Response Parsing (parseVendorResponse)**
**Prompt Engineering**:
```
Extract key information from vendor response including: price, currency, paymentTerms, 
deliveryDate, warranty, features, specifications. Rate completeness 0-100.
```

**Usage**: When email received → AI extracts structured data → Scored and stored

### 3. **Proposal Comparison (generateProposalComparison)**
**Prompt Engineering**:
```
Analyze vendor proposals and provide: scoring breakdown, pro vs con analysis, risk factors, 
overall recommendation with reasoning.
```

**Usage**: User initiates comparison → AI analyzes all proposals → Generates recommendation

### Design Philosophy
- **Structured Output**: Always request JSON to ensure consistency
- **Context Provision**: Include RFP details in prompts for better analysis
- **Error Handling**: Fallback scoring if AI parsing fails

## Email Integration

### Sending RFPs
1. Backend receives request with RFP ID and vendor list
2. Loads RFP and vendor details from database
3. Formats professional HTML email
4. Sends via Nodemailer + SMTP
5. Updates RFP status to "sent"

### Receiving Vendor Responses
1. IMAP connection monitors inbox every 5 minutes
2. Searches for UNSEEN emails
3. Parses email body and attachments using mailparser
4. Extracts vendor name and content
5. Triggers AI parsing
6. Stores proposal in database with parsed data

### Gmail Configuration
```
SMTP:
- Host: smtp.gmail.com
- Port: 587
- Use TLS
- Requires app password (not account password)

IMAP:
- Host: imap.gmail.com
- Port: 993
- Use TLS
- Same app password
```

## Running Locally

### Quick Start

```bash
# Terminal 1: Start MongoDB
mongod

# Terminal 2: Start Backend
cd backend
npm install
npm run dev

# Terminal 3: Start Frontend
cd frontend
npm install
npm start
```

### Testing the Workflow

1. **Create RFP**: Go to "Create RFP" tab, enter natural language description
2. **Add Vendors**: Go to "Vendors" tab, create vendor entries
3. **Send RFP**: Select RFP and vendors, click "Send RFP"
4. **Receive Response**: Forward a test email to your configured email address (or wait for actual vendor response)
5. **Compare Proposals**: Go to "Compare Proposals" tab, select RFP with multiple proposals

### Sample RFP Description

```
I need to procure 20 laptop computers and 15 monitors for our new office. 
The budget is $50,000 total. We need delivery within 30 days. 
Laptops should have minimum 16GB RAM, 512GB SSD, and Intel i7 or equivalent.
Monitors should be 27 inches with 4K resolution. 
Payment terms should be Net 30, and we require 1-year warranty on all equipment.
```

## Assumptions

1. **Single User**: No authentication; all operations assume single user context
2. **Email Configuration**: Users have SMTP/IMAP access (Gmail, Outlook, custom)
3. **AI Model Accuracy**: Assumes reasonably well-formatted vendor responses
4. **Email Parsing**: Vendor responses should be in email body (not complex attachments)
5. **Budget Format**: Budget is always a single number (not ranges)
6. **Timezone**: Uses system timezone; no explicit timezone handling
7. **Vendor Uniqueness**: Vendor names are unique in the system
8. **Proposal Format**: Assumes at least price information in vendor response

## Known Limitations

1. **Email Polling**: Uses 5-minute intervals instead of real-time webhooks
2. **No Attachment Parsing**: Complex PDF/Word attachments not deeply analyzed
3. **AI Dependency**: Quality depends on vendor response clarity and format
4. **No Bulk Import**: Vendors must be added one-by-one (no CSV import)
5. **No Editing History**: RFP changes not tracked or versioned
6. **Limited PDF Support**: Cannot parse complex PDF proposals
7. **Price Assumption**: Assumes single price quote (not tiered pricing)
8. **No Notification System**: No alerts for new proposals or deadlines
9. **No Role-Based Access**: No distinction between viewers and editors
10. **Basic Scoring**: Scoring algorithm is simple; doesn't account for custom criteria

## Future Enhancements

1. Multi-tenant support with authentication
2. Real-time email notifications via webhooks
3. Custom scoring rules per RFP
4. Bulk vendor import (CSV)
5. RFP versioning and approval workflows
6. AI-powered vendor discovery
7. Historical analysis of past RFPs
8. Integration with procurement platforms (SAP, Coupa)
9. Advanced PDF/document parsing
10. Mobile app for on-the-go RFP management

## Support & Questions

For issues or questions about this system, please refer to the documentation above or create an issue in the repository.

---

**Built with** ❤️ **using React, Node.js, and AI**

Last Updated: January 2026
