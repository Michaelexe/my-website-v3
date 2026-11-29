## Overview

Level Up is a social platform for mind-body health, built by a team of five at HackHive 2024. Health communities online can turn negative fast, which is the opposite of what someone working on their mental or physical health needs. Level Up is built around two positive kinds of posts: asking for advice, and sharing your wins.

## Features

1. ### Questions and Advice

   Users post questions in a category such as fitness, and other members can answer them with advice.

2. ### Sharing Wins

   A separate post type for celebrating progress, so the feed isn't only problems but achievements too. Posts support comments.

3. ### Accounts and Auth

   Registration and login use Passport with local and JWT strategies, on an Express API backed by PostgreSQL.

4. ### Content Moderation Prototype

   We prototyped moderation with Azure AI Content Safety, scoring text for hate, self-harm, sexual and violent content, as the basis for keeping the community constructive.

5. ### Deployed on Azure

   The backend is deployed to Azure App Service through a GitHub Actions workflow.

## My Role

I built the React frontend: the landing, login and register pages, the navbar and page layout, the home feed and the advice form. I then connected it to the backend, making authentication work end to end and wiring the pages to the API.
