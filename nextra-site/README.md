# Nextra – free AI website (Vercel + Google Gemini)

1. Get a free key: https://aistudio.google.com -> Get API key -> Create API key. Copy it.
2. Upload this folder to a new GitHub repository (github.com -> New repository -> "uploading an existing file").
3. Go to https://vercel.com, sign up with GitHub, Add New -> Project -> Import your repository -> Deploy.
4. In Vercel: Settings -> Environment Variables -> add GEMINI_API_KEY = your key. Then Deployments -> Redeploy.
5. Open your link (https://your-project.vercel.app). Share it with anyone.

Files: public/index.html (interface), api/chat.js (server that talks to Gemini with your key).
Optional: set MODEL to change the Gemini model (default gemini-2.5-flash).
