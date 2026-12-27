# Shahad Almatrudi, portfolio

My personal portfolio: selected projects, background and contact details.

## What's inside

- An Arabic calligraphy logo that writes itself when the page opens
- A line that draws down the page as you scroll
- Moving previews and real screenshots of the projects
- Light and dark themes
- Works on phones, and turns animation off for visitors who prefer reduced motion

## Built with

HTML, CSS and JavaScript. No framework, no build step and no packages to install.

## Run it

Open `index.html` in a browser.

## Structure

```
index.html        page content
css/styles.css    colors, layout and themes
js/script.js      animation, theme switch and contact form
assets/           logo and favicon, and the image shown when the link is shared
```

## Contact form

Messages are sent through Formspree, using `FORM_ID` in `js/script.js`. If it is empty, the form opens the visitor's email app instead.

## Updating

After changing the CSS or JavaScript, raise the `?v=` number on both links in `index.html`, so returning visitors get the new files instead of cached ones.
