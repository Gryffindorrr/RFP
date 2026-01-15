# Quick Start Guide

## 5-Minute Setup

### Step 1: Prerequisites
```bash
# Install Node.js 16+ from https://nodejs.org/
# Install MongoDB from https://www.mongodb.com/try/download/community

# Verify installation
node --version
npm --version
mongod --version
```

### Step 2: Get API Keys
1. **OpenAI API Key**: https://platform.openai.com/account/api-keys
2. **Gmail App Password**: https://myaccount.google.com/apppasswords
   - Enable 2FA first
   - Select "Mail" and "Windows Computer"

### Step 3: Clone and Install
```bash
cd RFP_Project/RFP

# Create .env file
cp .env.example .env

# Edit .env with your credentials
# Update: OPENAI_API_KEY, SMTP_USER, SMTP_PASSWORD, IMAP_USER, IMAP_PASSWORD

# Install dependencies
npm install --prefix backend
npm install --prefix frontend
```

### Step 4: Start Services
```bash
# Terminal 1: MongoDB (if local)
mongod

# Terminal 2: Backend
npm run dev --prefix backend
# Server at http://localhost:5000

# Terminal 3: Frontend
npm start --prefix frontend
# App at http://localhost:3000
```

## Using the System

### 1. Create an RFP
- Go to "Create RFP" tab
- Describe your needs: "I need 20 laptops and 15 monitors. Budget $50k. Delivery in 30 days. 16GB RAM, 27-inch 4K monitors. Payment net 30. 1-year warranty."
- Click "Create RFP"
- See structured RFP generated

### 2. Add Vendors
- Go to "Vendors" tab
- Click "Add New Vendor"
- Fill in company name, email, phone, contact person
- Click "Create Vendor"
- Repeat for multiple vendors

### 3. Send RFP
- In "Vendors" tab, scroll down to "Send RFP to Vendors"
- Select RFP from dropdown
- Check vendors you want to email
- Click "Send RFP"
- Email sent to all selected vendors

### 4. Receive Responses
- Vendors reply to the RFP email
- System checks inbox every 5 minutes
- Vendor responses automatically parsed
- Extracted data stored (price, terms, delivery, warranty)

### 5. Compare & Decide
- Go to "Compare Proposals" tab
- Select RFP with received proposals
- View all vendor proposals with scores
- Click "Generate AI Comparison"
- See AI recommendation with pros/cons

## Troubleshooting

### Port 5000/3000 Already in Use
```bash
# Find process using port
lsof -i :5000
# Kill it
kill -9 <PID>
```

### MongoDB Connection Failed
```bash
# Verify MongoDB is running
ps aux | grep mongod

# Start MongoDB
mongod --dbpath ~/data/db
```

### Email Not Sending
- Check SMTP credentials in .env
- Verify email is Gmail with app password
- Check email is enabled in .env.example

### OpenAI API Error
- Verify API key is correct
- Check API key has credits
- Try curl to test:
  ```bash
  curl https://api.openai.com/v1/models \
    -H "Authorization: Bearer sk-..."
  ```

## Sample Test Data

### RFP Description
```
I need to procure office equipment for our new 50-person office. 
Budget: $100,000 total. Delivery needed within 45 days.

Requirements:
- 50 office chairs (ergonomic, $300-400 each)
- 25 office desks (standard 60x30, $400-600 each)
- 50 desk lamps (LED, adjustable)
- 10 conference tables (large, 10x4, $1000-1500 each)

Payment terms: Net 30. 
Warranty: 2 years on all equipment.
Delivery: FOB our office.
```

### Test Email (as vendor response)
```
Subject: RE: RFP - Office Equipment Procurement

Dear Procurement Manager,

Thank you for the RFP. We are pleased to offer the following quote:

- 50 Office Chairs (Model XL500): $350 each = $17,500
- 25 Office Desks (Model WD-2400): $500 each = $12,500
- 50 LED Desk Lamps: $45 each = $2,250
- 10 Conference Tables (Model CT-Pro): $1,200 each = $12,000

TOTAL: $44,250

Delivery: 30 days from order
Payment Terms: Net 30
Warranty: 2 years parts and labor
Delivery: FOB destination (we handle shipping)

We can begin production immediately upon receiving order.

Best regards,
Office Furniture Solutions Inc.
sales@officefurniture.com
```

## What's Next

1. **Add More Vendors**: Create multiple vendor records for comparison
2. **Test Full Workflow**: Create RFP → Send → Receive → Compare
3. **Customize Scoring**: Edit proposal scoring weights in backend
4. **Customize Prompts**: Modify AI prompts for your industry
5. **Deploy**: Host on Heroku, AWS, Azure, or your infrastructure

## Documentation

- **README.md**: Full feature documentation
- **IMPLEMENTATION_GUIDE.md**: Technical architecture details
- **API endpoints**: Listed in README.md under "API Documentation"

## Support

For issues:
1. Check the README.md troubleshooting section
2. Review IMPLEMENTATION_GUIDE.md for technical details
3. Check backend logs in terminal
4. Verify all .env variables are set correctly

---

**Happy Procuring! 🚀**
