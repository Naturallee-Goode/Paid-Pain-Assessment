# Iteration 3 Retrospective

## Keep

- We turned a specific request from Mia into a clear acceptance check. The QR code had to open the intake form directly, so we tested it with iPhone and Android camera apps and from a printed copy. We recorded the results alongside the QR files so the next maintainer can repeat the checks. [QR verification](../../../docs/qr-code-generation.md)
- We kept work moving while we sorted out deployment problems. We used separate GitHub issues for the QR code, FAQ, security assessment, and maintenance checklist, which let us divide the work equally among everyone. [Iteration 3 planning](planning.md) · [Stand-up 27](https://github.com/Naturallee-Goode/Paid-Pain-Assessment/issues/157#issuecomment-7298900103)
- We also worked well together in figuring out how the site was deployed. For example, Girwan took initiative to email the previous contributors to this project to assist with finding out how the site was deployed and played a pivotal role in finding out bigCommerce deployment.
## Problem

- We began the iteration without knowing who could edit the live page or how the assessment had been deployed. Finding the page in BigCommerce resolved one part of that problem. End-to-end testing still depended on Mia reconnecting the production mailbox to EmailJS. [Hosting investigation #68](https://github.com/Naturallee-Goode/Paid-Pain-Assessment/issues/68) · [Deployment follow-up #170](https://github.com/Naturallee-Goode/Paid-Pain-Assessment/issues/170)

## Change

- We lost time figuring out how to update the live site because the previous handoff documentation left gaps about where it was hosted, who had publishing access, and how to deploy changes. We’ll document the full development and deployment workflow, from local setup and testing to production access, publishing, and verification, so the next team can make updates without having to rediscover those steps.

## Actions

| Action | Owner | Due | Completion evidence |
| --- | --- | --- | --- |
| We’ll verify the production flow after Mia reconnects the mailbox to EmailJS. | Griffen Bon | After the mailbox is reconnected | A dated synthetic intake reaches the intended inbox, and the 30- and 60-minute booking choices open the intended events. [#170](https://github.com/Naturallee-Goode/Paid-Pain-Assessment/issues/170) |
| We’ll verify the QR code after the final site deployment. | Lily Oswald | After the final deployment | A dated phone scan opens the final production assessment URL. [QR verification](../../../docs/qr-code-generation.md) |
| We’ll make the BigCommerce build repeatable and document how to roll back an update. | Jay Roy | Before the next production update | A maintainer can generate and preview the same single-file build from the repository and locate the rollback steps. [#162](https://github.com/Naturallee-Goode/Paid-Pain-Assessment/issues/162) |
| We’ll check the submission artifacts together before tagging the final commit. | Girwan Dhakal | Before creating the submission tag | The test plan, presentation PDF, demo, and Project snapshots are linked from the submission record. [#168](https://github.com/Naturallee-Goode/Paid-Pain-Assessment/issues/168) |

## Follow-up from Iteration 2

- We followed up with Mia about production access and found the live page in BigCommerce. [Stand-up 27](https://github.com/Naturallee-Goode/Paid-Pain-Assessment/issues/157#issuecomment-6964802075) · [Stand-up 28](https://github.com/Naturallee-Goode/Paid-Pain-Assessment/issues/161#issuecomment-7021200243)
- We got the user and developer guides completed.  [User guide PR #156](https://github.com/Naturallee-Goode/Paid-Pain-Assessment/pull/156) · [Developer guide PR #151](https://github.com/Naturallee-Goode/Paid-Pain-Assessment/pull/151)

[Iteration 2 retrospective](../iteration-2/retrospective.md)
