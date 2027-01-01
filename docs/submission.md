# Deployment and submission checklist

The code is configured for a free public GitHub Pages site. Follow these steps yourself; no GitHub account, repository, deployment, or chat share link has been created on your behalf.

## 1. Extract and verify the project

Open a terminal in the extracted `cin-checker` folder (the folder containing `package.json`). For example, if it is in Downloads:

```sh
cd ~/Downloads/cin-checker
npm ci
npm test
npm run build
npm run dev
```

Open the localhost URL printed in the terminal, click Try examples and Check identifiers, and confirm the summary shows 5 total / 3 valid / 1 needs verification / 1 invalid. Stop the server with Ctrl+C when done.

## 2. Export your authentic AI conversations

FileSure requires both share links and the complete, unedited Markdown files. A generated reconstruction would not satisfy this requirement.

1. After the final project conversation is complete, open that **original chat** in a desktop Chrome browser while signed in. Scroll to the first message to ensure the older content has loaded.
2. Install a Markdown chat-export extension from the Chrome Web Store. One option listed as exporting complete chats in Markdown is [ChatGPT Exporter](https://chromewebstore.google.com/detail/chatgpt-exporter/ambnlppcgbggjhmckhfhilglaaicehkg). It is a third-party extension, not an OpenAI product; review its requested access and privacy policy before installing.
3. On the original conversation tab, click the extension icon and select the entire conversation in Markdown, not a single reply or selected messages. If it outputs a ZIP, extract it and keep the actual Markdown file plus any referenced project attachments that are necessary and appropriate to share. Save the unedited file as `ai-chats/01-filesure-cin-checker.md` inside the project folder.
4. Open the Markdown file in your editor. Compare the first assignment message, every user prompt, assistant responses, the last exchange, and code blocks with the original chat. If anything is missing, reload/scroll to load the entire conversation and export again. Do not edit, summarize or generate a replacement transcript.
5. Repeat for every other AI conversation used on this take-home. Use the original export capability for editor chat history (Cursor, Claude Code, etc.).
6. In the original ChatGPT conversation choose **Share → Create link / Copy link**, with the whole conversation selected. Check the shared preview and open it in a signed-out/private window. A snapshot may need updating after additional messages. Save the link for the submission form. See [OpenAI's sharing instructions](https://help.openai.com/en/articles/7925741-chatgpt-shared-links-faq).
7. Review the export before putting it in a public repository. Share only task conversations; if they contain secrets or unrelated sensitive personal material, resolve the issue with FileSure rather than silently altering the required unedited chat. Remove the extension when no longer needed.

The extension is an example, not an independently audited or guaranteed export. The actual exported file must be visually checked for completeness, especially for a long conversation. The `ai-chats/.gitkeep` marker is not a chat export.

## 3. Create a public GitHub repository and push

Go to https://github.com/new and create a **Public** repository named `cin-checker`. Choose no README, license or gitignore (the project already contains its files). From the project directory, after adding your exports:

```sh
git init
git add .
git status
git commit -m "Build CIN and LLPIN checker"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/cin-checker.git
git push -u origin main
```

Replace YOUR_USERNAME with your actual GitHub username. If Git asks for your name/email, configure them using `git config user.name "Your Name"` and `git config user.email "your-email@example.com"`, then retry the commit. Authenticate using the GitHub sign-in prompt or your configured Git credential manager (not an account password). If a remote named origin already exists, check `git remote -v` first and use `git remote set-url origin https://github.com/YOUR_USERNAME/cin-checker.git` only if needed.

Do not commit credentials, local settings, dependencies, or generated build artifacts. Check the public repository displays your source, README, workflow and real Markdown exports.

## 4. Enable GitHub Pages

1. In your repository, open **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**. Do not select “Deploy from a branch” or create a second workflow.
3. Open **Actions → Deploy to GitHub Pages → Run workflow**, select branch `main`, and run it. (The initial push may fail to deploy if Pages was not enabled yet; the manual run after enabling should fix that.)
4. Wait for the build and deploy jobs to pass. The deployment will show the actual URL. For the proposed repo name, it normally looks like:

   `https://YOUR_USERNAME.github.io/cin-checker/`

5. Open that URL in an incognito/private window, with no GitHub sign-in. Check Try examples, the 5-result summary, one filter, and a mobile viewport. This confirms the CSS, JavaScript and Web Worker all load correctly at the project path.

On subsequent changes, commit and push to main; the workflow rebuilds and redeploys automatically. Pages hosts only `dist/`, not the source, chat exports or repository documentation (the public repository itself remains public).

If the site fails, open the failed workflow job, read its first error, and fix it before submitting. A 404 after a successful run may be a propagation delay or a wrong URL: use the actual deployment URL shown in the Pages settings.

## 5. Record and submit

The application asks for a live-style personal demonstration, camera on and screen shared, about 5 minutes (10 maximum). No AI-written script. Practice using the page, trace one example through the engine and worker, and show a real mistake and correction from the documented tests or ROC mapping review. Explain your own decisions in your own words.

Submit all items from https://careers.filesure.in/project/send:

- [ ] Public live checker URL, verified signed out
- [ ] Public GitHub repository URL with all code and chat Markdown exports
- [ ] Share links to every AI conversation and complete, unedited Markdown files in `ai-chats/`
- [ ] Candidate's own video link, accessible to the reviewers

Deadline as provided in the assignment: Sunday, 3 January, 11:59 pm India time.
