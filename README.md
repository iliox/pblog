# nishantthakur.com

## Write a post
Add a Markdown file in `src/content/blog/`. The file name becomes the address.

    ---
    title: "My post"
    date: 2027-01-05
    description: "One-line summary."
    tags: ["AI"]
    ---

    Post text here.

Add `draft: true` to keep it off the site (the file is still visible in a public repository).

## Run locally
    npm install
    npm run dev

Pushing to `main` publishes the site.
