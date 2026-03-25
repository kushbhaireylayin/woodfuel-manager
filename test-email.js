const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true, // Use SSL
  auth: {
    user: 'kunsangkarma81@gmail.com',
    pass: 'azvafuthnfrlrezu', // no spaces
  },
  tls: {
    rejectUnauthorized: false,
    ciphers: 'SSLv3'
  },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 10000
});

transporter.sendMail({
  from: '"WoodFueel Manager" <kunsangkarma81@gmail.com>',
  to: 'kunsangkarma81@gmail.com',
  subject: 'Test Email from WoodFueel Manager',
  html: '<h1>Test Email</h1><p>This is a test email to verify email configuration.</p>',
})
.then(info => {
  console.log('Email sent:', info.response);
})
.catch(error => {
  console.error('Error sending email:', error);
});