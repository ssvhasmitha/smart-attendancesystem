# AttendEase — AI Smart Attendance Management System

A static attendance dashboard with a server-side Google Gemini AI assistant.

## Features
- Dashboard, student directory and daily attendance register
- Attendance history and CSV export
- Browser LocalStorage for demo data
- Gemini AI assistant for attendance summaries, low-attendance identification and suggestions

## Run locally
Open `index.html` for the non-AI attendance features. The AI assistant requires deployment to Netlify with a configured `GEMINI_API_KEY` and Netlify Functions.

## Deploy on Netlify
1. Set the Netlify **Base directory** to the folder containing this README and `index.html` (if your repository stores the project inside `smart-attendance-system/`, use that as the base directory).
2. Set **Build command** to blank and **Publish directory** to `.`.
3. Ensure the `netlify` folder and `netlify.toml` are in that same base directory.
4. In Netlify: Site configuration / Environment variables, add `GEMINI_API_KEY` with your key from Google AI Studio. Do not put the key in HTML or JavaScript.
5. Trigger a fresh deploy.

## Important
This demo stores student and attendance data in the current browser only. It is not a shared multi-user database. Only send the minimum necessary student data to the AI service, and avoid sensitive personal information. AI output may be inaccurate; verify calculations against the register.
