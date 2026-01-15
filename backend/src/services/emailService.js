const nodemailer = require('nodemailer');
const Imap = require('imap');
const { simpleParser } = require('mailparser');

// Create transporter for sending emails
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

// Send RFP via email
async function sendRFP(vendor, rfp, rfpContent) {
  const mailOptions = {
    from: process.env.SMTP_USER,
    to: vendor.email,
    subject: `Request for Proposal: ${rfp.title}`,
    html: `
      <h2>Request for Proposal</h2>
      <h3>${rfp.title}</h3>
      <p>${rfp.description}</p>
      
      <h4>Budget</h4>
      <p>${rfp.budget.amount} ${rfp.budget.currency}</p>
      
      <h4>Items Required</h4>
      <ul>
        ${rfp.items.map(item => `<li>${item.quantity}x ${item.name} - ${item.specifications}</li>`).join('')}
      </ul>
      
      <h4>Requirements</h4>
      <p><strong>Delivery:</strong> ${rfp.deadline || 'ASAP'}</p>
      <p><strong>Payment Terms:</strong> ${rfp.paymentTerms || 'Net 30'}</p>
      <p><strong>Warranty:</strong> ${rfp.warranty || 'Not specified'}</p>
      
      <p>Please reply with your proposal.</p>
      <p>Best regards,<br/>Procurement Team</p>
    `,
    text: rfpContent,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('RFP sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Error sending RFP:', error);
    throw error;
  }
}

// Setup IMAP connection for receiving emails
const imap = new Imap({
  user: process.env.IMAP_USER,
  password: process.env.IMAP_PASSWORD,
  host: process.env.IMAP_HOST,
  port: process.env.IMAP_PORT,
  tls: process.env.IMAP_TLS === 'true',
});

// Search for incoming RFP responses
async function checkForResponses(callback) {
  imap.openBox('INBOX', false, async (err, box) => {
    if (err) {
      console.error('Error opening mailbox:', err);
      return;
    }

    // Search for unseen emails
    imap.search(['UNSEEN'], async (err, results) => {
      if (err) {
        console.error('Search error:', err);
        return;
      }

      if (results.length === 0) {
        console.log('No new emails');
        callback([]);
        return;
      }

      const f = imap.fetch(results, { bodies: '' });
      const emails = [];

      f.on('message', async (msg) => {
        const parsed = await simpleParser(msg);
        emails.push({
          from: parsed.from.text,
          to: parsed.to.text,
          subject: parsed.subject,
          text: parsed.text,
          html: parsed.html,
          attachments: parsed.attachments || [],
          receivedAt: new Date(),
        });
      });

      f.on('error', (err) => {
        console.error('Fetch error:', err);
      });

      f.on('end', () => {
        callback(emails);
      });
    });
  });
}

// Connect IMAP and start listening
function startEmailListener(newEmailCallback) {
  imap.on('error', (err) => {
    console.error('IMAP error:', err);
  });

  imap.on('end', () => {
    console.log('IMAP connection ended');
  });

  imap.openBox('INBOX', false, (err, box) => {
    if (err) throw err;
    checkForResponses(newEmailCallback);
  });

  // Check for new emails every 5 minutes
  setInterval(() => {
    checkForResponses(newEmailCallback);
  }, 5 * 60 * 1000);
}

// Connect to IMAP server
function connectIMAP() {
  return new Promise((resolve, reject) => {
    imap.connect((err) => {
      if (err) {
        console.error('IMAP connection failed:', err);
        reject(err);
      } else {
        console.log('IMAP connected');
        resolve();
      }
    });
  });
}

module.exports = {
  sendRFP,
  connectIMAP,
  startEmailListener,
  checkForResponses,
};
