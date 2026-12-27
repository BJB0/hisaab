# Hisaab

Hisaab helps small businesses turn customer payment promises into a seven-day cash forecast and check whether a delay could leave a bill uncovered. Open Initiative · Sarvam Year-End Hackathon.

## Run locally

Use Node.js 22 or later. On Windows, double-click Start Hisaab.cmd. Alternatively, run `node server.mjs` in this folder and open http://127.0.0.1:4318. No dependencies to install. Use a single browser tab. Data persists in this browser's local storage. Reset demo restores four fictional invoices and today's starting scenario.

## Try it

Choose Sharma Traders, select Try a sample, review the two instalments and save. The projected balance moves from −₹3,500 to ₹20,500. Delay all promises by a week to see a ₹16,000 shortfall. Cash stays at ₹18,000 until a verified receipt is entered through Manage. Partial receipts reduce the earliest instalments first.

Sample mode uses a predefined schedule for the sample text. Custom messages require manual entry in that mode.

## Live Sarvam mode

Use Connect Sarvam to enter your Indus API key locally before recording your screen. The server makes a short test chat request and keeps the key in memory. Alternatively, start with SARVAM_API_KEY set in the environment. Use Disconnect to clear the current key. Never commit credentials.

With a connected key, Record sends up to 25 seconds of microphone audio to Saaras v4 in codemix mode. Check the transcript, then choose Review promise. Sarvam 105B receives the message, current India date and invoice balance. Review the proposed amounts and dates before saving. Try “Kal paanch hazaar bhej dunga, baaki chaar din mein.” Only use fictional examples or authorized data.

## Scope

This local prototype tracks unpaid invoices, whole rupees, one upcoming bill, and user-confirmed schedules. Forecasts count promises dated today through seven days ahead and subtract the bill when due. The delay option shifts promise dates for simulation only. Payment verification is manual. The prototype has no bank sync, WhatsApp integration or automated outreach. Keep this server local.

## Checkpoint 3

Ask permission to record and share a short clip with the judges. Hand the app to a first-time user without instructions. Watch what they try first, whether they need help, and how they interpret cash versus promises. Capture one specific observation and the change it motivates. Use a viewable recording link in [the checkpoint form](https://tally.so/r/X5qPvY).
