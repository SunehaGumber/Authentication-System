import nodemailer from 'nodemailer';
import config from '../config/config.js';

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        type: 'OAuth2',
        user: config.CLIENT_USER,
        refreshToken: config.REFRESH_TOKEN,
        clientSecret: config.CLIENT_SECRET,
        clientId:config.CLIENT_ID
    }
})

transporter.verify((error, success) => {
    if (error) {
        console.error("Error commecting to email server:", error);
    }
    else {
        console.log("Email Server is ready to send messages")
    }
})

export const sendEmail = async (to, subject, text, html)=>{
    try {
        const info = await transporter.sendMail({
            from: `"AUTH_APP" <${config.CLIENT_USER}>`,
            to,
            subject,
            text,
            html
        }) 
        console.log("Message sent: %s", info.messageId);
        console.log("Preview URL :%s",nodemailer.getTestMessageUrl(info))
    }
    catch (err) {
        console.error("Error sending email:", err);
        throw err;
    }
}
export default transporter;