# Decoraciones Kawaii

This is an e-commerce project for "Decoraciones Kawaii" built with Next.js, TypeScript, Tailwind CSS, and Firebase.

## Overview

Decoraciones Kawaii is a business in Peru that sells products (gifts like flower bouquets, gift boxes, plush toys, chocolates) and services (rental of furniture and decorations for events).

This website aims to automate sales of products and capture leads for services.

## Tech Stack

- **Frontend**: Next.js with TypeScript and Tailwind CSS
- **Backend/Database**: Firebase (Firestore for data, Storage for images)
- **Hosting/Deployment**: Vercel

## Getting Started

### Prerequisites

- Node.js installed
- Firebase project created (see Firebase Setup below)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Set up environment variables (see Firebase Setup)

4. Run the development server:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Firebase Setup

1. Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Firestore and Storage
3. Get your Firebase config from Project Settings > General > Your apps
4. Create a `.env.local` file in the root directory with:
   ```
   NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
   ```

## Deployment

This project is set up for automatic deployment on Vercel.

1. Push the code to a GitHub repository
2. Connect the repository to Vercel
3. Add the environment variables in Vercel dashboard

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
