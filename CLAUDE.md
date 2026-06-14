## Deploy Configuration (configured by /setup-deploy)
- Platform: GitHub Pages
- Production URL: https://memeuxui.github.io/configmakeathonprototype/
- Deploy workflow: .github/workflows/deploy.yml
- Deploy status command: HTTP health check
- Merge method: merge
- Project type: web app
- Post-deploy health check: https://memeuxui.github.io/configmakeathonprototype/

### Custom deploy hooks
- Pre-merge: npm run build
- Deploy trigger: automatic on push to main
- Deploy status: poll production URL
- Health check: https://memeuxui.github.io/configmakeathonprototype/
