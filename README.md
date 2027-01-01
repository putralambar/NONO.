# NONO.

**Nono Heryana | Academic Research Portfolio**

A bilingual Jekyll-based academic portfolio for publications, books, research, and blog posts.

![Homepage](screenshots/home-1440.png)

## Content Management

- Publications and books: `_bibliography/`
- Blog posts: `_posts/`
- Content templates: `templates/`
- Configuration: `_config.yml`

Use the [book template](templates/book.bib) or [publication template](templates/publication.bib), complete the available fields, and set `published = {true}`.

The website automatically generates bilingual profiles, research interests, publication statistics, citation networks, search indexes, and printable CVs from BibTeX entries.

## Local Development

Requirements: Ruby 3.2 or 3.3, Bundler 4.1.4, and optionally Node.js 22 or 24.

```sh
bundle install
bundle exec jekyll serve --livereload
```

Open http://127.0.0.1:4000/

## License

MIT License.

Copyright (c) Nono Heryana.