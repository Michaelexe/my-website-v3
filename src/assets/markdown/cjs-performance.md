## Overview

CJS Performance is the website for Coach Jules, an athletic performance coach. It presents the coaching programs and services, explains the benefits of training (enhanced performance, injury prevention, confidence and resilience), and showcases client testimonials. It's live at [cjsperformance.online](https://cjsperformance.online).

## Features

1. ### Programs, Services and Testimonials

   Dedicated pages for the coach's programs, services and background, with program content loaded from JSON so it can be updated without touching the layout.

2. ### A Blog the Client Can Run

   Blog posts are managed through a git-based CMS, so the client can write posts and upload images without editing code.

3. ### Clean Blog URLs Without a Framework

   The site is plain HTML, CSS and JavaScript. A small Node script, run by GitHub Actions, generates a static page for each post from a template, giving every post a clean, shareable URL.
