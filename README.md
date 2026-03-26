# POS Sentiment Frontend

This folder is the website for the POS Sentiment project.

It connects to:

- your **Supabase cloud project** for auth, database, and storage
- your **ML app** for sentiment analysis

This guide is written for someone with **0 technical experience**.

## Important: what runs where

This frontend does **not** use a local database.

Even when you run the frontend on your computer, it still connects to:

- your **remote Supabase cloud project**
- either your **local ML app** or your **deployed ML app**

## What you need before you start

Install these first:

1. **Git**
   Download: [https://git-scm.com/downloads](https://git-scm.com/downloads)
2. **Node.js 20 or newer**
   Download: [https://nodejs.org/](https://nodejs.org/)
3. **A Supabase cloud project**
   Set up the backend first using [pos-sentiment-be/README.md](/Users/macbook/Alga/Work/Others/pos-sentiment/pos-sentiment-be/README.md)
4. **An ML app URL**
   Use either:
   - your local ML app from [pos-sentiment-ml/README.md](/Users/macbook/Alga/Work/Others/pos-sentiment/pos-sentiment-ml/README.md)
   - or your deployed Hugging Face Space URL
5. **A Vercel account** if you want to deploy online
   Sign up: [https://vercel.com/signup](https://vercel.com/signup)

After installing Node.js, close the terminal and open it again.

- On **Windows**, use `PowerShell`
- On **Mac**, use `Terminal`

## 1. Clone the project

If you already downloaded this project, skip this section.

From the GitHub page of this project:

1. Click the green **Code** button
2. Copy the repository URL
3. Run:

```bash
git clone <PASTE_THE_REPOSITORY_URL_HERE>
cd <THE_FOLDER_THAT_WAS_CREATED>
cd pos-sentiment-fe
```

## 2. Get the 2 Supabase values you need

Open your Supabase project dashboard.

You need:

- **Project URL**
- **anon key**

You can find them from:

- the **Connect** button in your project
- or **Project Settings** -> **API Keys**

Important:

- Use the **anon key**
- Do **not** use the service role key in the frontend

## 3. Choose how the frontend will connect to ML

This project supports **2 ML options**.

### Option A: connect to ML running on your computer

Use this if you want:

- frontend on your computer
- ML on your computer

In that case, first start the ML app from [pos-sentiment-ml/README.md](/Users/macbook/Alga/Work/Others/pos-sentiment/pos-sentiment-ml/README.md).

The frontend should use:

```text
http://localhost:7860
```

### Option B: connect to deployed ML

Use this if you have already deployed the ML app to Hugging Face Spaces.

The frontend should use the **root URL** of the Space, for example:

```text
https://your-username-your-space-name.hf.space
```

Important:

- Use the **root URL only**
- Do **not** add `/gradio_api/call/predict`
- Do **not** add `/api/predict`

### Very important rule

If you deploy the frontend to **Vercel**, you must use a **public ML URL**.

That means:

- local frontend + local ML = works
- local frontend + deployed ML = works
- deployed frontend on Vercel + deployed ML = works
- deployed frontend on Vercel + `http://localhost:7860` = will **not** work

## 4. Create your environment file

Inside `pos-sentiment-fe`, create a file named:

```text
.env.local
```

Paste this template:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
NEXT_PUBLIC_SENTIMENT_API_URL=http://localhost:7860
```

Replace the values with your real ones.

If you are using deployed ML instead of local ML, use:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
NEXT_PUBLIC_SENTIMENT_API_URL=https://your-username-your-space-name.hf.space
```

Notes:

- You only need **3 values**
- Do not put quotes around the values
- Save the file after editing it
- `.env.local` is already ignored by Git, so it should stay private on your computer
- If you see older examples in this repo that mention extra variables, you can ignore them for this frontend setup

## 5. Install the frontend

Run:

```bash
npm install
```

This can take a few minutes the first time.

## 6. Run the frontend locally

Run:

```bash
npm run dev
```

Then open:

- [http://localhost:3000](http://localhost:3000)

If everything is connected correctly:

- the login page should open
- you should be able to register a new account
- products should load from your Supabase cloud project

## 7. If you want admin access

New accounts created from the frontend are normal buyer accounts.

If you want to access the admin pages, follow the admin step in:

- [pos-sentiment-be/README.md](/Users/macbook/Alga/Work/Others/pos-sentiment/pos-sentiment-be/README.md)

That README shows how to promote your account to `admin` in Supabase.

## 8. Deploy the frontend to Vercel

The easiest beginner-friendly path is the Vercel website.

### Before you deploy

Make sure:

1. your Supabase cloud project is already working
2. your ML app is deployed to a public URL
3. this project exists in a GitHub repository that Vercel can import

### Deploy steps

1. Open [https://vercel.com/new](https://vercel.com/new)
2. Sign in to Vercel
3. Import your GitHub repository
4. When Vercel asks which project to deploy, select this repository
5. Set the **Root Directory** to:

```text
pos-sentiment-fe
```

6. Vercel should detect **Next.js**
7. Open the **Environment Variables** section
8. Add these variables:

```text
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
NEXT_PUBLIC_SENTIMENT_API_URL
```

9. Paste the same values you used in `.env.local`
10. For `NEXT_PUBLIC_SENTIMENT_API_URL`, use your **public deployed ML URL**, not `localhost`
11. Click **Deploy**

When deployment finishes, Vercel will give you a website URL such as:

```text
https://your-project-name.vercel.app
```

## 9. Update Supabase after Vercel deployment

After you have a Vercel URL, update your Supabase project so auth works correctly online.

In Supabase Dashboard:

1. Open **Authentication**
2. Open **URL Configuration**
3. Set **Site URL** to your Vercel URL, for example:

```text
https://your-project-name.vercel.app
```

4. Add this redirect URL too:

```text
https://your-project-name.vercel.app/**
```

If you still want local development to keep working, also keep:

```text
http://localhost:3000/**
```

If you changed Supabase settings after deployment, it is a good idea to open Vercel and redeploy once.

## 10. Test the deployed frontend

Open your Vercel URL and test these things:

1. Register a new account
2. Log in
3. Open the buyer pages
4. Submit a review
5. Confirm the review gets a sentiment result

If reviews are saved but every sentiment becomes `neutral` with confidence `0`, the frontend probably cannot reach the ML app.

## Troubleshooting

### `npm` is not recognized

Node.js is not installed correctly, or the terminal was open during installation.

Install Node.js from [https://nodejs.org/](https://nodejs.org/), then close and reopen the terminal.

### The app opens but products do not load

Usually this means:

- the Supabase URL is wrong
- the Supabase anon key is wrong
- the backend schema from `pos-sentiment-be` has not been pushed yet

### Login or register does not work

Check your Supabase project:

1. backend schema was pushed successfully
2. **Confirm email** is turned off
3. **Site URL** and **Redirect URLs** are correct

The backend README explains those Supabase settings in detail.

### Reviews save, but sentiment looks wrong or always neutral

Usually this means the ML URL is wrong or the ML app is offline.

Check:

- local ML should be running at `http://localhost:7860`
- deployed ML should use the root URL like `https://your-space-name.hf.space`
- do not use `/gradio_api/call/predict` in the environment variable

### The Vercel site works, but sentiment does not work there

This usually means `NEXT_PUBLIC_SENTIMENT_API_URL` in Vercel is still pointing to:

```text
http://localhost:7860
```

That only works on your own computer.

Change it in Vercel to your public ML URL, then redeploy.

### The Vercel site loads, but auth redirects incorrectly

Check Supabase Dashboard -> **Authentication** -> **URL Configuration** and make sure:

- **Site URL** is your real Vercel domain
- the Vercel domain is also added to **Redirect URLs**

## Quick summary

If you want the shortest version, this is the core local setup:

```bash
git clone <PASTE_THE_REPOSITORY_URL_HERE>
cd <THE_FOLDER_THAT_WAS_CREATED>
cd pos-sentiment-fe
npm install
npm run dev
```

With this `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
NEXT_PUBLIC_SENTIMENT_API_URL=http://localhost:7860
```

Or, if your ML app is deployed:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
NEXT_PUBLIC_SENTIMENT_API_URL=https://your-username-your-space-name.hf.space
```
