
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: process.env.SMTP_SECURE === 'true',

    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

async function sendResetEmail(email, resetLink) {
    const mailOptions = {
        from: process.env.SMTP_FROM,
        to: email,
        subject: 'Password Reset Request',

        text: `You requested a password reset.

Click the link below to reset your password:
${resetLink}

This link expires in 15 minutes.

If you did not request this, please ignore this email.`
    };

    return await transporter.sendMail(mailOptions);
}

module.exports = sendResetEmail;
