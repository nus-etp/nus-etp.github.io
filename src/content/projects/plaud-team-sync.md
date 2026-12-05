---
name: NUSX Plaud Team Sync
summary: A Chrome extension that copies your own Plaud recordings into your NUSX Plaud Team workspace.
kind: Chrome extension
audience: NUSX staff
status: live
published: 2026-11-07
copyReview: draft
handlesUserData: true
privacy:
  lastUpdated: 2026-11-07
  intro: >-
    NUSX Plaud Team Sync is a Chrome extension for NUSX staff. It copies your own Plaud recordings into the
    Team files of your NUSX Plaud Team workspace.
  sections:
    - heading: What it handles
      items:
        - >-
          **Plaud sign-in data.** The Plaud workspace token and refresh token that Plaud Web issues to
          you, your Plaud API region and your current workspace ID. It reads the Plaud sign-in cookie
          (`pld_ut`) on `plaud.ai` to renew access.
        - >-
          **Recording metadata.** The list of your Plaud recordings: IDs, names, start times,
          durations and whether each has a transcript. The extension does not download or read the audio,
          transcripts or summaries.
        - >-
          **Its own settings and history.** The team workspace and folder you chose, sync options, and
          which recordings it has already shared or asked Plaud to transcribe.
    - heading: What it does with it
      items:
        - >-
          Lists your recordings, asks Plaud to transcribe the ones without a transcript, and shares eligible
          recordings into your team's Team files, using Plaud's own API on your behalf.
        - All of this data stays in `chrome.storage.local` in your Chrome profile.
        - >-
          It is sent only to Plaud (`*.plaud.ai`), over HTTPS. It is not sent to NUSX, the developer, or
          any other third party, and there is no analytics or tracking.
    - heading: Sharing and retention
      items:
        - >-
          The extension does not sell or transfer your data, and does not use it for any purpose other than the
          single purpose above.
        - >-
          Recordings it shares become visible to all members of your Plaud Team workspace, as with sharing from
          Plaud Web. Plaud's own privacy policy governs data held by Plaud.
        - Removing the extension deletes everything it stored in your browser.
  contact:
    team: NUSX AI & Systems
    email: song.luar@nus.edu.sg
---

Plaud Team Sync saves NUSX staff from sharing Plaud recordings with their team one by one.

- It lists the recordings in your own Plaud account.
- It asks Plaud to transcribe any recording that does not have a transcript yet.
- It shares eligible recordings into the Team files of your NUSX Plaud Team workspace.

Everything runs in your browser through Plaud's own API. The extension keeps its data in your Chrome profile, sends it only to Plaud, and has no analytics or tracking.
