## Overview

S.A.G.E. is a student activity and event management platform, built with a teammate for CSCI 4230U (Advanced Web Development) at Ontario Tech. Clubs struggle to get the word out and to pick event times that students can actually make, and students have no single place to discover what's happening on campus. S.A.G.E. gives both sides their own app on top of one shared API.

It's deployed and live at [sage-clubs.vercel.app](https://sage-clubs.vercel.app).

## Architecture

- The backend is a Flask REST API using the application-factory pattern with modular Blueprints (auth, clubs, events, comments, media, calendar), SQLAlchemy models and PostgreSQL.
- Two React + Vite frontends: a student app for discovering clubs and events, and an executive portal for running a club.
- Media uploads go straight to Cloudinary, keeping binary data off the app server and serving images from a CDN.

## Features

1. ### Student App

   Students can browse clubs and events, open a club or event page, join in, and discuss events in the comments. The app supports light and dark themes.

2. ### Executive Portal

   Club executives get a dashboard to create and edit their club, manage members and fellow executives, and create, edit and delete events.

3. ### Best-Time-to-Host Heatmap

   A Selenium scraper collects course schedules and enrollment counts, and a calendar endpoint aggregates them into a day-by-time heatmap of when students are busiest. It's shown right on the create-event page, so executives can pick a time when the most students are free.

4. ### Role-Based Permissions

   JWT authentication with hashed passwords guards every protected route. Executive-only actions (adding, removing and promoting execs, editing club details) are enforced server-side, not just hidden in the UI.

5. ### Tested and Containerized

   A pytest suite covers auth flows, the club lifecycle, exec permissions, events and media (with Cloudinary mocked), running against an in-memory SQLite database. GitHub Actions runs the tests and builds both frontends on every PR, and the backend ships with a Dockerfile.

## My Role

I built the student-facing app and the event comments feature (frontend and API), added the routes for listing all clubs and events, and took the project to production: preparing the backend and both frontends for deployment and configuring CORS for the live site.
