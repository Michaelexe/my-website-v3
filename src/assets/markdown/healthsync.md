## Overview

HealthSync is an AI medical-intake assistant built by a team of four at HackHive 2025. Clinicians spend a large part of every appointment writing notes instead of talking to the patient. HealthSync runs the intake conversation itself, asking questions the way a nurse would, and builds a structured medical chart in real time as the patient answers.

## How It Works

Each turn of the conversation goes to a Next.js API route that calls **Llama 3.3 70B** through the Together AI API. A strict system prompt makes the model behave as a charting assistant, not a chatbot:

- It must reply with **valid JSON only**, never free text.
- Findings are organized by **SOAP** (Subjective, Objective, Assessment, Plan) using correct medical terminology.
- It must **flag missing information instead of guessing**, and ask one specific follow-up question at a time.

Every response carries two parts: a new charting entry (typed as a *warning* or a regular *message*) and the next question to ask. The frontend appends the entry to the chart and shows the question in the chat, so the chart grows as the interview goes on.

## Features

1. ### Conversational Intake, by Voice or Text

   Patients can type or speak. Voice input uses the browser's built-in speech recognition, with visual feedback while it's listening.

2. ### Live Charting Panel

   A side panel shows the chart as it's built, with warnings visually distinguished from routine notes so important findings stand out.

3. ### Two Assistant Personas

   Users can pick between two assistants, Ava and Eli, before starting the intake.

## My Role

I built the chat experience: the chat page and message state, sending the conversation to the AI route and rendering its replies, feeding the returned charting data into the charting panel, and fixing the listening and charting states when navigating back.
