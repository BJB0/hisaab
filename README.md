# Hisaab

[Try Hisaab on your phone](https://hisaab-cashflow.vercel.app/)

Hisaab helps small businesses turn customer payment promises into a seven-day cash forecast and check whether a delay could leave a bill uncovered. Open Initiative · Sarvam Year-End Hackathon.

## Run locally

Use Node.js 22 or later. On Windows, double-click Start Hisaab.cmd. Alternatively, run `node server.mjs` in this folder and open http://127.0.0.1:4318. No dependencies to install. Use a single browser tab. Data persists in this browser's local storage. Reset demo restores four fictional invoices and today's starting scenario.

## Try it

Choose Sharma Traders, select **Try a sample message**, review ₹5,000 due tomorrow and ₹19,000 due in four days, then save. The projected balance moves from −₹3,500 to ₹20,500 and shows ₹36,500 in promised payments still to arrive. Under **Whose payments arrive 7 days late?**, select Sharma Traders to see a ₹3,500 shortfall or All customers to see a ₹16,000 shortfall. The comparison shows both projected balances and the main forecast identifies the first date cash runs short. Cash stays at ₹18,000 until a verified receipt is entered through Manage. Choose the instalment the receipt pays. If the amount uniquely matches an instalment due today, Hisaab selects it automatically. You can also explicitly apply the receipt to the oldest instalments first.

The sample button loads a labeled preset schedule. In live mode, paste or record a message to use Sarvam 105B extraction. If a message mentions paying the rest and the draft leaves a balance unallocated, Hisaab flags it for review. The source message is stored with the promise in this browser and is visible when editing it.

An outstanding instalment whose date has passed is marked **Missed** and excluded from the forecast. Open its invoice to record a verified receipt or set a new date. An unpaid bill stays in the forecast after its due date. Once paid, update cash on hand and mark **Bill already paid** in **Edit cash & bills**.

With Sarvam connected, choose **Scan invoice** and take or upload a photo. You can also scan the included fictional invoice. Sarvam Document AI reads the customer, invoice number, amounts and due date from the image. Review the fields, confirm the unpaid balance in whole rupees, and select **Add invoice & attach promise**. The payment assistant opens with the newly added invoice selected. Record or paste the customer's promise and review the schedule before saving.

When a saved promise exists in live mode, choose an **Audio language** in the forecast and select **Listen to summary**. Bulbul v4 Flash reads the current cash, projected balance and any shortfall in the selected language. The controls stay available after a refresh and Hisaab remembers your language in this browser. The summary uses the same amounts as the forecast, including when you simulate a delay.

## Live Sarvam mode

Use Connect Sarvam to enter your Indus API key locally before recording your screen. The server makes a short test chat request and keeps the key in memory. Alternatively, start with SARVAM_API_KEY set in the environment. Use Disconnect to clear the current key. Never commit credentials.

With a connected key, Record sends up to 25 seconds of microphone audio to Saaras v4 in codemix mode. Check the transcript, then choose Review promise. Sarvam 105B receives the message, current India date and invoice balance. Review the proposed amounts and dates before saving. Try “Kal paanch hazaar bhej dunga, baaki chaar din mein.” Only use fictional examples or authorized data.

## Scope

This local prototype tracks unpaid invoices, whole rupees, one upcoming bill, and user-confirmed schedules. Forecasts count promises dated today through seven days ahead and subtract the bill when due. The delay option shifts promise dates for simulation only. Payment verification is manual. The prototype has no bank sync, WhatsApp integration or automated outreach. Keep this server local.

## Deploy on Vercel

Import the repository with the project root set to the repository root. Vercel serves `public/` and runs `api/hisaab.mjs` as a serverless function. Set `SARVAM_API_KEY` as a sensitive Production environment variable and redeploy after changing it. The hosted app uses this server-side key for live mode. Without it, visitors can still try a sample or enter a schedule manually.

Push to `main` to update production. Check the commit SHA in Vercel's deployment details to confirm which version is live.
