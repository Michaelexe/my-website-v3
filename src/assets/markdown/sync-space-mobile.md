## Overview

SyncSpace is a calendar and task management application designed specifically for users who time-block their days. The project was inspired by personal friction with existing calendar tools, where sharing schedules was cumbersome and the separation between to-do lists and calendar events felt artificial. For time blockers, tasks are almost always tied to a specific time—making this division unnecessary.

To address this, SyncSpace unifies calendar events and to-dos under a single data model. In this system, to-dos are simply events without an assigned date or time. This design enables users to quickly capture future tasks without friction and later schedule them seamlessly by dragging items directly from the to-do list onto the calendar.

## Key Features & Design Decisions

1. ### Unified Event & To-Do Data Model

   Calendar events and to-dos are stored within the same collection, with to-dos represented as unscheduled events. This eliminates context switching and aligns naturally with time-blocking workflows.

2. ### Drag-to-Schedule Workflow

   Users can quickly capture tasks as unscheduled to-dos and later schedule them by dragging them directly onto the calendar. This interaction supports rapid task capture while preserving flexibility.

3. ### Group-Based Availability & Scheduling

   SyncSpace allows users to create groups and add friends, enabling visibility into shared availability. Users can schedule events that are automatically visible to all group members, simplifying coordination and planning.

4. ### Calendar Sharing with Privacy-Aware Availability Views

   Instead of exposing full event details, SyncSpace focuses on availability-based sharing, making it easier to coordinate schedules without compromising personal information.

5. ### Google Calendar Synchronization

   Users can sync their Google Calendar to keep external events in alignment with SyncSpace, ensuring a single source of truth across platforms.

6. ### Personalization Through Themes
   Built-in theme customization allows users to tailor the interface to their preferences, improving usability and long-term engagement.

## Upcoming Features & Roadmap

1. ### Jump-to-Date Navigation

   Introduce quick navigation that allows users to jump directly to any specific date, reducing friction when planning far ahead or reviewing past schedules.

2. ### Task & Productivity Analytics

   Add analytics dashboards to track task completion rates, time-block adherence, and productivity trends over time. These insights will help users better understand how they allocate their time and identify areas for improvement.

3. ### Automatic Google Calendar Synchronization
   Expand Google Calendar integration to support continuous, automatic two-way synchronization. This ensures changes made in either platform are reflected in real time, eliminating manual refreshes and maintaining a true single source of truth.

4. ### SyncSpace on the Web

   A Next.js web client is in progress, sharing the same Firebase backend. So far it has a scrolling calendar that tracks which days are on screen, drag-to-select date ranges for new events, recurring events, and a task panel.
