# Security Maintenance Checklist
* When hosting, ensure that the site uses HTTPS.
* When replacing the public key in code (as described in deployment.md), ensure that the listed public key is NOT the private key. If it is, regenerate the private key.
* If the EmailJS limit of 200 emails per month is ever reached, investigate potential spam. Implement reCAPTCHA as described in www.emailjs.com/docs/user-guide/adding-captcha-verification/


Initial placeholder for recurring security/operations review.
