const nodemailer = require('nodemailer');

const sendEmail = async ({ email, subject, html }) => {
  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: `"DarazClick Support" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: subject,
      html: html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email dispatched to ${email}: ${info.messageId}`);
    return true;
  } catch (error) {
    console.error('Nodemailer SMTP Error:', error.message);
    console.log('--- EMAIL FALLBACK LOG FOR TESTING ---');
    console.log(`To: ${email}`);
    console.log(`Subject: ${subject}`);
    console.log(`Content HTML: \n${html}`);
    console.log('--------------------------------------');
    return false;
  }
};

module.exports = sendEmail;
