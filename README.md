# Shopify Countdown Timer App

A MERN stack Shopify App that allows merchants to display countdown timers on their storefront.

## Features
- **Fixed Timers**: Specific start/end dates.
- **Evergreen Timers**: Resets for each visitor (session-based).
- **Targeting**: Apply to specific products or collections (Placeholder UI).
- **Analytics**: basic impression tracking.
- **Theme App Extension**: Lightweight, zero-dependency widget.

## Tech Stack
- **Backend**: Node.js, Remix, Express.
- **Database**: MongoDB (Mongoose).
- **Frontend**: React, Polaris.
- **Extension**: Liquid, Vanilla JS.

## Setup

1.  **Install Dependencies**
    ```bash
    npm install
    ```

2.  **Environment Variables**
    Create a `.env` file (or update `shopify.app.toml` environment section) with:
    ```
    SHOPIFY_API_KEY=your_api_key
    SHOPIFY_API_SECRET=your_api_secret
    SHOPIFY_APP_URL=https://your-ngrok-url.io
    SCOPES=write_products,write_content
    MONGODB_URI=mongodb+srv://itspariocalicut:vvdrawqXegS8OQgd@cluster0.ro5s52j.mongodb.net/countdowns
    ```

3.  **Run Development Server**
    ```bash
    npm run dev
    ```

4.  **Database**
    Ensure your MongoDB Atlas cluster is accessible (Network Access -> Allow All or your IP).

## Architecture Decisions
- **Mongoose vs Prisma**: Switched to Mongoose to leverage MongoDB's native flexibility and User preference.
- **Custom Session Storage**: Implemented `MongooseSessionStorage` to avoid Prisma dependency for Auth.
- **Vanilla JS Widget**: To keep the bundle size small (<15KB) and ensure high performance on the storefront.
