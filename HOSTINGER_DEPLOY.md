# Deploying Property Group Buying to Hostinger

## Option 1: Hostinger Node.js Web App / VPS (Full-Stack + AI Chatbot)
1. Upload the project files (or connect your Git repository) to Hostinger Node.js Hosting (Node 22+ recommended).
2. In Hostinger **Environment Variables**, add:
   - `GEMINI_API_KEY` = your Gemini API key
   - `NODE_ENV` = `production`
3. Configure the build and start commands:
   - **Install command**: `npm install`
   - **Build command**: `npm run build`
   - **Start command**: `npm start` (runs `node server.ts`, serving both the React frontend and `/api/chat`)

## Option 2: Hostinger Shared Web Hosting (Static Only)
If using static hosting without a Node.js server:
1. Run `npm run build` locally.
2. Upload the contents of the generated `dist/` folder directly into `public_html/`.
3. The included `.htaccess` file inside `dist/` automatically handles SPA routes (`/properties`, `/group-buying`, `/emi-calculator`, etc.) without 404 errors.
   *(Note: The AI Chatbot requires Option 1 or a Node.js backend so `GEMINI_API_KEY` stays protected on the server.)*
