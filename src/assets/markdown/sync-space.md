## Overview

SyncSpace is a calendar for people who time-block their days and plan together. The project was inspired by personal friction with existing calendar tools, where sharing schedules was cumbersome and the separation between to-do lists and calendar events felt artificial. For time blockers, tasks are almost always tied to a specific time, making this division unnecessary.

To address this, SyncSpace unifies calendar events and to-dos under a single data model. In this system, to-dos are simply events without an assigned date or time. This design enables users to quickly capture future tasks without friction and later schedule them by dragging items directly from the to-do list onto the calendar.

SyncSpace runs on two clients that share one Firebase backend: a Flutter app for Android and a Next.js app for the desktop browser. A change made on one shows up on the other in real time. AI assistants can connect to it too, through a built-in MCP server.

## Key Features & Design Decisions

1. ### Unified Event & To-Do Data Model

   Calendar events and to-dos are stored within the same collection, with to-dos represented as unscheduled events. This eliminates context switching and aligns naturally with time-blocking workflows. Each event type decides how its items are completed: ticked by hand, ticked off automatically when they end, or never ticked at all.

2. ### Drag-to-Schedule Workflow

   Users can quickly capture tasks as unscheduled to-dos and later schedule them by dragging them directly onto the calendar. Dragging an event back onto the task list turns it into a to-do again, so plans can be undone as easily as they are made.

3. ### Subtasks Inside Events

   A long block can be broken into subtasks, each with its own time inside the event. On the web, holding Shift and dragging sketches a subtask straight onto the block. Repeating events keep a separate set of ticks for each day.

4. ### One Backend, Two Clients

   The web app was built after the phone app and reads and writes the exact same Firestore documents, so there is no sync layer to maintain. It shares the phone's design and adds what a large screen is good at: an adjustable multi-day view, a month view, drag to move and resize, keyboard shortcuts, and a side panel for to-dos, habits, friends and groups. Phone visitors to the web app are offered the Android app instead of a cramped layout.

5. ### Friends and Shared Free Time

   Tapping a friend shows their week. Tapping again returns to your own calendar, shaded where they are free, and an event drawn there can be shared with just that friend so it appears on both calendars.

6. ### Group Availability Heatmap

   Selecting a group shades the calendar by how many members are free, so the best slot stands out at a glance. A "best times" list ranks the open slots for a chosen duration, and group events are visible to every member. The heatmap waits until every member's schedule has loaded before drawing, so it never shows a misleading partial picture.

7. ### Privacy-Aware Sharing

   Each user chooses how much others see, from nothing, to plain "busy" blocks, to titles, to full details, with separate settings for individual friends and groups. A preview shows your calendar exactly as a given friend sees it.

8. ### AI Assistants Through MCP

   The web app hosts a remote MCP server, so Claude, ChatGPT, Cursor and other AI apps can read the calendar, find free time and create events. Users connect by signing in and approving access through OAuth 2.1. Every request runs as that user, so the same Firestore security rules apply and no service account is needed. Tokens are signed and encrypted rather than stored, which keeps the server stateless.

9. ### A Calendar for the Assistant

   The assistant can also have a calendar of its own. Work handed to it becomes an item with a brief, a status, running notes and a final summary, so its plan and progress are visible next to the user's own week.

10. ### Public Booking Page

    A shareable link lets anyone request a free time without an account. The page only shows when the owner is free, never what they are doing, and each slot can be held only once, so two people cannot take the same time. The owner confirms a request to put it on the calendar. The booking pop-up on this website is a SyncSpace booking page.

11. ### Habit Tracker with a Contribution Graph

    Each habit gets a year-long grid in the style of GitHub's contribution graph, with one square per day that deepens in colour as the daily target is met. Habits can be simple check-offs or count toward a target such as three glasses of water. Streaks and yearly totals are computed from the same data. Each habit stores one small document per year, which keeps reads cheap and lets both clients update a single day without overwriting each other.

12. ### Insights

    A dashboard shows where the time went over the last 7, 30 or 90 days: hours by event type, busiest weekdays, time of day, task completion, and how much was done by the user or by their assistant.

13. ### Home-Screen Widgets

    Eight Android widgets built with Jetpack Glance cover the next event, today's agenda, to-dos, a friend's day, a group's free time, the assistant's work, the habit graph and quick habit buttons. To-dos and habits can be ticked off in place, without opening the app.

14. ### Reminders & Notifications

    Events can carry reminders, and push notifications announce friend requests, group invites, and shared and group events.

15. ### Search

    One search box finds events, to-dos and people, and jumps straight to an item on the calendar.

16. ### Google Calendar Import

    Users can import their Google Calendar to see external events alongside their SyncSpace plans. Both clients write the same documents, so importing from either one updates events instead of duplicating them.

17. ### Personalization Through Themes

    Eighteen themes, light and dark, are available on both phone and web.

## Upcoming Features & Roadmap

1. ### Jump-to-Date Navigation

   Introduce quick navigation that allows users to jump directly to any specific date, reducing friction when planning far ahead or reviewing past schedules.

2. ### Two-Way Google Calendar Synchronization

   Expand the one-way Google Calendar import into continuous, automatic two-way synchronization, so changes made in either place are reflected in the other without a manual refresh.

3. ### iOS Widgets

   Bring the home-screen widgets to iOS with WidgetKit, matching what Android has today.
