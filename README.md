# Kavin K K — Developer Portfolio

A standalone personal portfolio for Kavin K K, featuring scroll-driven cinematic transitions, an interactive generative sculpture, project showcases, an academic profile, and contact information.

## Run locally

Open `public/index.html` in your browser, or serve the directory:

```bash
python -m http.server 8000 --directory public
```

Then visit http://localhost:8000.

## Deploy to Render

1. Push this directory to a GitHub repository.
2. In Render, choose **New > Static Site**, then select that repository.
3. Choose the `main` branch.
4. Use these settings:
   - Build Command: `echo "No build required"`
   - Publish Directory: `public`
5. Deploy the static site. Render will provide your public URL.

This site uses plain HTML, CSS, Canvas and JavaScript. It needs no Node dependencies, backend, API keys, external image assets, or platform-specific hosting configuration.

## Structure

- `public/index.html`: content and semantic markup
- `public/style.css`: base layout, responsive styles and original motion
- `public/script.js`: interactive artwork, navigation and project details
- `public/cinematic.css`: scroll-linked scenes and transition styling
- `public/cinematic.js`: aperture, prism and tile-flip animations

The public-facing HTML contains personal contact information. Keep the repository private if you do not want the source publicly visible.
