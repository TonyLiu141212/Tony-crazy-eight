# Tony's Crazy Eights

A classic Crazy Eights card game built with React, Tailwind CSS, and Motion.

## Features
- Standard 52-card deck.
- 10 cards dealt to each player.
- Challenging AI opponent.
- Smooth animations and responsive design.
- "8" is a wild card.

## Deployment to Vercel

1. **Push to GitHub**:
   - Create a new repository on GitHub.
   - Initialize git in your project: `git init`
   - Add files: `git add .`
   - Commit: `git commit -m "Initial commit"`
   - Push to GitHub:
     ```bash
     git remote add origin <your-github-repo-url>
     git branch -M main
     git push -u origin main
     ```

2. **Deploy on Vercel**:
   - Go to [Vercel](https://vercel.com).
   - Click "Add New" -> "Project".
   - Import your GitHub repository.
   - Vercel will automatically detect the Vite project.
   - Click "Deploy".

## Environment Variables
If you plan to use Gemini AI features, add the following environment variable in Vercel:
- `GEMINI_API_KEY`: Your Google AI Studio API Key.
