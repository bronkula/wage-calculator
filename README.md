# Wage Calculator

## GitHub Pages Deployment

This project is configured for automatic deployment to GitHub Pages using GitHub Actions.

### How it works

- On every push to the `main` branch, a CI/CD pipeline builds the app and deploys it to the `gh-pages` branch.
- The site is then served from GitHub Pages at `https://<your-username>.github.io/wage-calculator/`.

### Setup steps

1. Make sure your repository is public (or enable GitHub Pages for private repos if you have GitHub Pro).
2. In your repository settings, set GitHub Pages to deploy from the `gh-pages` branch (root or `/` folder).
3. Push to `main`—the workflow will build and deploy automatically.

### Notes

- The Vite build is configured to use the correct base path (`/wage-calculator/`).
- No manual deployment is needed; everything is automated.
- You can monitor deployment status in the Actions tab on GitHub.

---
