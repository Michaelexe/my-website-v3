## Overview

SyncSpace is a calendar and task management application designed specifically for users who time-block their days. The project was inspired by personal friction with existing calendar tools, where sharing schedules was cumbersome and the separation between to-do lists and calendar events felt artificial. For time blockers, tasks are almost always tied to a specific time—making this division unnecessary.

To address this, SyncSpace unifies calendar events and to-dos under a single data model. In this system, to-dos are simply events without an assigned date or time. This design enables users to quickly capture future tasks without friction and later schedule them seamlessly by dragging items directly from the to-do list onto the calendar.

SyncSpace now runs on two clients that share one Firebase backend: a Flutter app for phones and a Next.js app for the desktop browser. A change made on one shows up on the other in real time.

## Key Features & Design Decisions

1. ### Unified Event & To-Do Data Model

   Calendar events and to-dos are stored within the same collection, with to-dos represented as unscheduled events. This eliminates context switching and aligns naturally with time-blocking workflows.

2. ### Drag-to-Schedule Workflow

   Users can quickly capture tasks as unscheduled to-dos and later schedule them by dragging them directly onto the calendar. Dragging an event back onto the task list turns it into a to-do again, so plans can be undone as easily as they are made.

3. ### One Backend, Two Clients

   The web app was built after the phone app and reads and writes the exact same Firestore documents, so there is no sync layer to maintain. It mirrors the phone's themes and calendar layout, and adds what a large screen is good at: day, 3-day, week and month views, drag to move and resize, keyboard shortcuts, and a side panel for tasks, habits, friends and groups. Phone visitors to the web app are offered the Android app instead of a cramped layout.

4. ### Group Availability Heatmap

   Selecting a group shades the calendar by how many members are free, so the best slot stands out at a glance. A "best times" list ranks the open slots for a chosen duration, and group events are visible to every member. The heatmap waits until every member's schedule has loaded before drawing, so it never shows a misleading partial picture.

5. ### Calendar Sharing with Privacy-Aware Availability Views

   Friends can overlay each other's calendars. Instead of exposing full event details by default, SyncSpace focuses on availability-based sharing: each user chooses how much others see, from plain "busy" blocks, to titles, to full details.

6. ### Habit Tracker with a Contribution Graph

   Each habit gets a year-long grid in the style of GitHub's contribution graph, with one square per day that deepens in colour as the daily target is met. Habits can be simple check-offs or count toward a target such as three glasses of water. Current streak, best streak and yearly total are computed from the same data. Each habit stores one small document per year, which keeps reads cheap and lets both clients update a single day without overwriting each other.

7. ### Home-Screen Widgets

   Android widgets built with Jetpack Glance cover the next event, today's agenda, to-dos that can be ticked off in place, a group's free time, and the habit graph. A separate habit widget gives one button per habit to mark it done without opening the app. The group widget asks which group to show when it is placed, so several can sit side by side.

8. ### Reminders & Notifications

   Events can carry reminders, and push notifications announce friend requests, group invites and new group events.

9. ### Search

   One search box finds any event or to-do, past or upcoming, and jumps straight to it on the calendar.

10. ### Google Calendar Synchronization

    Users can sync their Google Calendar to keep external events in alignment with SyncSpace, ensuring a single source of truth across platforms.

11. ### Personalization Through Themes

    Built-in theme customization allows users to tailor the interface to their preferences, and the same themes are available on phone and web.

## Upcoming Features & Roadmap

1. ### Jump-to-Date Navigation

   Introduce quick navigation that allows users to jump directly to any specific date, reducing friction when planning far ahead or reviewing past schedules.

2. ### Task & Productivity Analytics

   Add analytics dashboards to track task completion rates, time-block adherence, and productivity trends over time. These insights will help users better understand how they allocate their time and identify areas for improvement.

3. ### Automatic Google Calendar Synchronization

   Expand Google Calendar integration to support continuous, automatic two-way synchronization. This ensures changes made in either platform are reflected in real time, eliminating manual refreshes and maintaining a true single source of truth.

4. ### iOS Widgets

   Bring the agenda, group and habit widgets to iOS with WidgetKit, matching what Android has today.
