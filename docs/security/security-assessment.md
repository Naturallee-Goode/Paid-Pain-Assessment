# Security Assessment

Initial placeholder. Update to match the actual architecture.

## Quick rundown on architecture
The website itself is static HTML/CSS/Javascript page, served directly to the user
Data is sent as an email to the sponsor through EmailJS. No data is received or stored on the back end.

## Points of attack
Since the site is a static webpage, its attack surface is limited. However, the following could be cause for concern.
- EmailJS (Denial of Service)
    - EmailJS's free tier only allows 200 emails per month. A malicious user could create their own Javascript application to spam the account with messages. 
    - In the future, this can be prevented by implementing reCAPTCHA verification. Check www.emailjs.com/docs/user-guide/adding-captcha-verification/ for more information.
Besides that, only downstream attacks are of concern (i.e. a breach of EmailJS servers)


## HIPAA compliance
We found that HIPAA compliance was not required for this website, as the sponsor does not make any covered transactions with insurance providers. The following would be needed if HIPAA-compliance became required:
- EmailJS is not HIPAA-compliant on the free tier. You would need to switch to the business plan and sign a BAA
- Gmail is not HIPAA-compliant. You would need to switch to a HIPAA-compliant email service.
- Calendly is not HIPAA-compliant. You would need to switch to a HIPAA-compliant scheduling service.