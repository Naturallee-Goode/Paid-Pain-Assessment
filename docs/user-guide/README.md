# Paid Pain Assessment User Guide

## Overview

The Paid Pain Assessment is a browser-based wellness intake form. It helps you describe areas of discomfort, review educational information, choose a consultation type, and schedule a session.

No account or sign-in is required.

> This tool provides wellness education, movement support, and self-care guidance. It does not provide medical diagnosis or treatment.

## Who This Guide Is For

This guide is primarily for people completing the Paid Pain Assessment on a phone, tablet, or computer. It also explains the optional steps a wellness provider may assist with, including advanced muscle selection.

Technical maintainers should use the repository's development and deployment guides for installation, configuration, and service-account instructions.

## User Roles and Permissions

The application does not use accounts, sign-in, or role-based access controls.

| Role | What the person can do | Access needed |
| --- | --- | --- |
| Assessment participant | Open and complete the intake, use the body map, optionally use a movement scan, submit responses, and schedule a consultation | Public form link or QR code; camera permission only for an optional movement scan |
| Wellness provider | Help a participant use the form or advanced muscle selection and receive submitted intake information through the configured email service | No special in-app role; access to received submissions is managed outside the application |

Do not share mailbox, scheduling-service, or other administrative credentials with assessment participants.

## Quick Start

1. Open the live assessment link or scan its approved QR code.
2. Enter the required contact information.
3. Choose a body area and optionally add side or muscle details.
4. Complete the pain, trigger, wellness-goal, consultation, product-support, and consent sections.
5. Submit the form and review the confirmation screen.
6. Use the displayed calendar to schedule a consultation.

## Guide Contents

- [Before You Begin](#before-you-begin)
- [Opening the Assessment](#opening-the-assessment)
- [Completing the Intake Form](#completing-the-intake-form)
- [Optional Movement Scans](#optional-movement-scans)
- [Submitting the Form](#submitting-the-form)
- [Scheduling a Consultation](#scheduling-a-consultation)
- [Clearing or Restarting the Form](#clearing-or-restarting-the-form)
- [Keyboard Access](#keyboard-access)
- [Troubleshooting](#troubleshooting)
- [Privacy](#privacy)
- [Support](#support)

## Before You Begin

For the best experience:

- Use a current version of Chrome, Safari, Firefox, or Edge.
- Connect to the internet.
- Allow camera access only if you choose to use a movement scan.
- Have your contact information available.
- Allow several minutes to complete the intake and schedule a consultation.

## Opening the Assessment

Open the live assessment using its direct link or scan the approved QR code with your phone's standard camera.

The QR code opens a blank intake form on the production site.

Your answers are not saved for later. Complete the form in one session, and avoid refreshing or closing the page before submission.

## Completing the Intake Form

Fields marked with an asterisk (`*`) are required.

Body-area, side, muscle, trigger, routine-note, and product-support selections are optional unless the form marks them as required. You must provide the required contact information, pain level, wellness goal, consultation preference, and consent before submitting.

### 1. Contact Information

Enter your full name, email address, and phone number. Make sure the information is correct so the wellness provider can contact you.

![Blank contact-information fields](user-guide-photos/ContactInformation.png)

### 2. Interactive Body Map

The body map begins in simple view.

1. Choose the body area where you feel discomfort.
2. Review the educational list of possible issues.
3. Optionally choose **Left**, **Right**, or **Both**.
4. Select **Clear Selection** or **Clear side** to remove a choice.

The possible-issues information is educational and is not a diagnosis.

![Body-area selection controls](user-guide-photos/AreaSelection.png)

#### Provider-Assisted Muscle Selection

The **Explore muscles (advanced)** feature is optional. If a wellness provider is assisting you, they may use it to select a specific muscle and review additional educational information.

You do not need to select a muscle to complete the intake form.

Select **Return to simple view** to close the advanced view. Returning to simple view keeps the selected body area and side but clears the optional muscle selection. Switching body areas clears the previous muscle and side selections.

To use provider-assisted muscle selection, first choose a body area. Then search for a specific muscle or select one on the model.

![Advanced muscle-selection view](user-guide-photos/Advanced.png)

### 3. Pain Details

Provide information about:

- How long the discomfort has been present
- How the discomfort feels
- Your pain level from 0 to 10

You may select more than one description, such as **Tight / Stiff**, **Sore / Achy**, or **Sharp**.

Pain Level (0-10) is an interactive slider to select your pain level. Moving the slider to the left indicates lower pain and moving the slider to the right indicates a higher pain level.

![Pain-details fields and pain-level slider](user-guide-photos/PainDetails.png)

### 4. Triggers and Daily Factors

Select any activities that make the discomfort worse. You may also enter optional notes about your work, activity level, or daily routine.

Multiple triggers may be selected.

Select the optional notes field and enter any relevant information about your work, activity level, or daily routine.

![Triggers and optional daily-routine notes](user-guide-photos/Triggers.png)

### 5. Wellness Goal

Select one or more areas where you would like support:

- Reducing pain or soreness
- Moving more comfortably
- Improving posture
- Recovering from daily activity or workouts
- Supporting long-term comfort and mobility

![Wellness-goal options](user-guide-photos/WellnessGoal.png)

### 6. Consultation Preference

Choose one consultation type:

- **Quick Pain Check** — 15 minutes
- **Movement & Relief Session** — 30 minutes
- **Full Wellness Assessment** — 60 minutes

Your selection determines which scheduling calendar appears after submission.

### 7. Product Support

Indicate whether you are interested in learning about plant-based pain-support products.

![Product-support interest options](user-guide-photos/ProductSupport.png)

### 8. Consent and Disclaimer

Read and accept the required wellness disclaimer before submitting the form.

![Required consent and wellness disclaimer](user-guide-photos/Disclaimer.png)

## Optional Movement Scans

The upper- and lower-body movement scans are optional. They use your device's camera to estimate joint angles and provide movement feedback.

Camera processing occurs locally in the browser. Video is not uploaded or saved by the application. Use the scan only when you have enough clear space to move safely.

### Upper Body Scan

1. Select **Upper Body Scan**.
2. Select **Start Camera**.
3. Allow camera access when prompted.
4. Stand where your upper body and arms are visible.
5. Raise your arms overhead and lower them to complete a repetition.
6. Review the joint angles, score, repetition count, and feedback.
7. Select **Back to Intake Form** when finished.

### Lower Body Scan

1. Select **Lower Body Scan**.
2. Select **Start Camera**.
3. Allow camera access when prompted.
4. Stand where your full body is visible.
5. Perform a squat and return to standing.
6. Review the joint angles, score, repetition count, and feedback.
7. Select **Back to Intake Form** when finished.

Movement scores and feedback are educational and are not medical assessments.

## Submitting the Form

1. Review your responses.
2. Select **Get My Wellness Summary & Book My Session**.
3. Correct any fields highlighted with an error.
4. Wait for the successful-submission message.

After submission, the confirmation screen displays:

- A summary of your information
- The scheduling calendar for your selected session
- The next steps for your consultation

The submitted intake is sent to the wellness provider by email.

![Submission confirmation screen](user-guide-photos/Confirmation.png)

## Scheduling a Consultation

Use the calendar on the confirmation screen to schedule the consultation type selected in the intake form.

The available appointment options are:

- **Goode Wellness Discovery Call** — a 15-minute one-on-one meeting through Microsoft Teams
- **Goode Relief Session** — a 30-minute one-on-one, in-person meeting
- **Goode Wellness Consultation** — a 60-minute one-on-one, in-person meeting

1. Choose an available date from the calendar.
2. Choose one of the available appointment times displayed for that date.
3. Follow the scheduling prompts to enter your details and confirm the appointment.

Available dates and times may differ from those shown in the example below.

![Consultation calendar with an available date and appointment times](user-guide-photos/Scheduling.png)

After booking, you should receive a confirmation containing the session details. Review the consultation type, date, time, and time zone to make sure the appointment is correct. You should also receive a calendar invitation at the email address entered during scheduling.

![Scheduled consultation confirmation with appointment details](user-guide-photos/SchedulingConfirmation.png)

## Clearing or Restarting the Form

Select **Clear Form** to remove your responses. Confirm the prompt before the form resets. Clearing the form also resets the body map to its initial simple view.

After a successful submission, select **Return to Form** to start again.

## Keyboard Access

- Press `Tab` to move between controls.
- Press `Enter` or `Space` to activate buttons.
- Use the keyboard to select body areas, side options, and form choices.

## Troubleshooting

### The Form Will Not Submit

- Complete every field marked with an asterisk.
- Enter a valid name, email address, and phone number.
- Select at least one wellness goal.
- Choose a consultation preference.
- Accept the consent and disclaimer.
- Check the page for highlighted error messages.

### A Submission Error Appears

Confirm that you are connected to the internet and try again. If the error continues, contact the wellness provider.

### The Body Map Does Not Load

- Refresh the page.
- Confirm that you are connected to the internet.
- Try a current version of another supported browser.

You can still complete the other intake sections if optional body-map details are unavailable.

### The Camera Will Not Start

- Allow camera access in the browser.
- Confirm that another application is not using the camera.
- Use the secure live site with an `https://` address.
- Refresh the page and try again.

### The Scan Does Not Detect Movement

- Make sure your body is fully visible.
- Improve the lighting.
- Move farther from the camera.
- Remove visual obstructions.
- Perform the movement slowly.

### The Scheduling Calendar Does Not Appear

Confirm that the form was submitted successfully and that you selected a consultation preference. Refresh the page or try another supported browser if necessary.

## Privacy

- No user account is required.
- The QR code contains only the public live-form URL.
- Camera frames are processed locally in the browser and are not saved by the application.
- Intake responses are sent to the wellness provider by email.
- Do not submit information you do not want included with your intake.

## Support

For questions or assistance, contact **Naturallee Goode** at **info@naturalleegoode.com**.
