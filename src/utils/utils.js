import crypto from 'crypto'
export function generateOTP() {
    return crypto.randomInt(100000, 999999)
}
export function generateHTMLforEmail(otp) {
    return `<!DOCTYPE html>
            <html lang="en">
            <head>
                <title></title>
            </head>
            <body>
                <div>
                    <h2>Your Verification code.</h2>
                    <h1>${otp}</h1>
                    <p>Please enter this code for verification.</p>
                </div>
            </body>
        </html>
    `       
}

export function resetPasswordCode(otp) {
    return `<!DOCTYPE html>
            <html lang="en">
            <head>
                <title></title>
            </head>
            <body>
                <div>
                    <h2>Your Verification code.</h2>
                    <h1>${otp}</h1>
                    <p>Please enter this code for resetting your password.</p>
                </div>
            </body>
        </html>
    `       
}