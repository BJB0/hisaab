# Hisaab

[Try Hisaab on your phone](https://hisaab-cashflow.vercel.app/)

Hisaab helps small businesses turn customer payment promises into a seven-day cash forecast and check whether a delay could leave a bill uncovered. Open Initiative · Sarvam Year-End Hackathon.

## Run locally

Use Node.js 22 or later. On Windows, double-click Start Hisaab.cmd. Alternatively, run `node server.mjs` in this folder and open http://127.0.0.1:4318. No dependencies to install. Use a single browser tab. Data persists in this browser's local storage. Reset demo restores four fictional invoices and today's starting scenario.

## Try it

Choose Sharma Traders, select Try a sample, review the two instalments and save. The projected balance moves from −₹3,500 to ₹20,500. Delay all promises by a week to see a ₹16,000 shortfall. Cash stays at ₹18,000 until a verified receipt is entered through Manage. Partial receipts reduce the earliest instalments first.

Sample mode uses a predefined schedule for the sample text. Custom messages require manual entry in that mode.

With Sarvam connected, choose **Scan invoice** and take or upload a photo. You can also scan the included fictional invoice. Sarvam Document AI reads the customer, invoice number, amounts and due date from the image. Review the fields, confirm the unpaid balance in whole rupees, and select **Add invoice & attach promise**. The payment assistant opens with the newly added invoice selected. Record or paste the customer's promise and review the schedule before saving.

After saving a promise in live mode, choose an **Audio language** in the forecast and select **Listen to summary**. Bulbul v4 Flash reads the current cash, projected balance and any shortfall in the selected language. Hisaab remembers the choice in your browser. The summary uses the same amounts as the forecast, including when you simulate a delay.

## Live Sarvam mode

Use Connect Sarvam to enter your Indus API key locally before recording your screen. The server makes a short test chat request and keeps the key in memory. Alternatively, start with SARVAM_API_KEY set in the environment. Use Disconnect to clear the current key. Never commit credentials.

With a connected key, Record sends up to 25 seconds of microphone audio to Saaras v4 in codemix mode. Check the transcript, then choose Review promise. Sarvam 105B receives the message, current India date and invoice balance. Review the proposed amounts and dates before saving. Try “Kal paanch hazaar bhej dunga, baaki chaar din mein.” Only use fictional examples or authorized data.

## Scope

This local prototype tracks unpaid invoices, whole rupees, one upcoming bill, and user-confirmed schedules. Forecasts count promises dated today through seven days ahead and subtract the bill when due. The delay option shifts promise dates for simulation only. Payment verification is manual. The prototype has no bank sync, WhatsApp integration or automated outreach. Keep this server local.

## Deploy on Vercel

Import the repository with the project root set to the repository root. Vercel serves `public/` and runs `api/hisaab.mjs` as a serverless function. Set `SARVAM_API_KEY` as a sensitive Production environment variable and redeploy after changing it. The hosted app uses this server-side key for live mode. Without it, visitors can still try a sample or enter a schedule manually.

Push to `main` to update production. Check the commit SHA in Vercel's deployment details to confirm which version is live.
