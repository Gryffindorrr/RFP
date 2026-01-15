require('dotenv').config();

module.exports = {
  // Server Configuration
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',

  // Database Configuration
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/rfp-management',

  // AI Configuration
  openaiApiKey: process.env.OPENAI_API_KEY,

  // SMTP Configuration (Email Sending)
  smtp: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER,
    password: process.env.SMTP_PASSWORD,
  },

  // IMAP Configuration (Email Receiving)
  imap: {
    host: process.env.IMAP_HOST,
    port: parseInt(process.env.IMAP_PORT || '993'),
    user: process.env.IMAP_USER,
    password: process.env.IMAP_PASSWORD,
    tls: process.env.IMAP_TLS === 'true',
  },

  // Frontend Configuration
  frontendUrl: process.env.REACT_APP_API_URL || 'http://localhost:3000',
};
