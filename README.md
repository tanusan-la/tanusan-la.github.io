# Portfolio

A personal portfolio built with [Eleventy](https://www.11ty.dev/) (a static site generator). It is hosted for free on GitHub Pages and has no database, server or paid service.

## Preview locally

You need [Node.js](https://nodejs.org/) 20 or newer.

```bash
npm install      # first time only
npm start        # opens a live preview at http://localhost:8080 and reloads as you edit
npm test         # builds the site, then checks links, anchors, alt text and icon labels
```

## Update your content

All content lives in `src/`. You never need to touch the layout files to change text.

| What | File |
|---|---|
| Name, title, tagline, location, email, social links, CV path | `src/_data/site.yaml` |
| About section (Markdown) | `src/content/about.md` |
| Three key facts above About | `key_facts` in `src/_data/site.yaml` |
| Projects, one file per project | `src/projects/*.md` |
| CV sections (experience, leadership, education, awards) and skills | `src/_data/cv.yaml` |
| Full archive page (`/archive/`), extra rows | `src/_data/archive.yaml` |
| CV PDF | `src/assets/files/cv.pdf` |
| Profile photo | `src/assets/img/src/profile.jpg` (square, 400 px or larger) |
| Project images (originals) | `src/assets/img/src/` |

**Menu, contact and footer** are shared by every page: `src/_includes/menu.njk` and `contact.njk`. The closing invitation text is `contact_heading` and `contact_text` in `site.yaml`.

**Websites and apps.** A project with `live: { url, button, line, note }` and `logo` gets an "Open" button on its page and in the archive, and is listed under "Websites and apps I built" on the home page and in the CV. Logos live in `src/assets/img/logos/`. Make the CV PDF again after a change.

The archive page lists every highlight project automatically, plus the rows in `archive.yaml`, newest first. Each row's `category` drives the filter buttons.

**Placeholders.** Any text written `[[like this]]` is a placeholder. It shows with a dashed yellow outline on the site. Replace it with your own text and delete the brackets. `npm test` reports how many placeholders are left, and you can search `src/` for `[[` to find them.

**Projects.** To add a project, copy `src/projects/01-example-project.md`, rename it, and edit the front matter:
- `featured: true` shows the project on the home page (keep it to about five); the rest are linked under "More projects". Every project appears in the archive.
- `order` sets the position in the list, `draft: true` hides a project, and `results` and `links` are optional.
- Work with no code or screenshots fits too: leave `thumbnail` and `links` empty.
- **Images:** put the original in `src/assets/img/src/` and set `thumbnail: "assets/img/src/name.jpg"` and `thumbnail_alt`. The build makes resized AVIF, WebP and JPEG versions automatically.
- **Still to add:** list missing items under `todo:`. They show at the bottom of the project page in the local preview and never on the published site.
- **A page of its own:** set `detail_page: true`. The text below the front matter becomes `/projects/<file-name>/`, and the card links to it.

**Social icons.** Add only the profiles you use under `socials:` in `site.yaml`. `network` is a [Simple Icons](https://simpleicons.org) slug, such as `github`, `x`, `instagram` or `behance`. LinkedIn is not in Simple Icons, so `src/assets/icons/linkedin.svg` holds the official LinkedIn In-Bug from brand.linkedin.com, wrapped so it takes the icon colour. All other icons come from Lucide. The email icon and the "Get in touch" link appear once `email` is set.

**CV download.** The "Download CV" link appears only when `src/assets/files/cv.pdf` exists. To regenerate the PDF after editing `cv.yaml`, run `npm start`, open http://localhost:8080/cv/print/, choose Print → Save as PDF (A4, no headers/footers), and save it over `src/assets/files/cv.pdf`.

## Publish on GitHub Pages (free)

1. Create a **public** repository on GitHub. Its name sets your URL:
   - `<username>.github.io` gives `https://<username>.github.io/`
   - any other name, such as `portfolio`, gives `https://<username>.github.io/portfolio/`
2. Push this folder to the repository's `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial portfolio"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo>.git
   git push -u origin main
   ```
3. On GitHub, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**.
4. The workflow in `.github/workflows/deploy.yml` then builds, checks and publishes the site on every push to `main`. It sets the correct path prefix for either URL type automatically. Follow the progress in the **Actions** tab.
5. Set `url:` in `site.yaml` to your final address. Link previews, `sitemap.xml` and `robots.txt` use it. The preview picture is `src/assets/img/og.jpg`. To use a custom domain, add it under Settings → Pages.

To test the project-site paths locally, build with a prefix:

```bash
PATH_PREFIX=/portfolio/ npm test
```

## Home page design (December 2026)

The home page works as a digital business card for links, QR codes and NFC cards:
a profile card with Save contact and Download CV, a Connect with me card, three areas of work,
highlight numbers and a visual roadmap, then About, Projects and CV.

- All home-page text lives in `src/_data/site.yaml` (`socials`, `hello`, `areas`, `highlights`, `roadmap`).
- Area photos: `photo` and `photo_alt` under `areas` in `site.yaml`. The old drawings in `src/_includes/art/` are no longer used.
- Save contact file: `src/assets/files/tounou-chanthavongsa.vcf` (no phone number; add one if wanted).
- Fonts: Pretendard (Latin) and Noto Sans Lao. Icons: Lucide and Simple Icons.
- Before and after screenshots: `work/screenshots/`. Design previews: `work/preview/`.
- `src/_includes/scene.njk` (the old landmark drawings) is no longer used.
