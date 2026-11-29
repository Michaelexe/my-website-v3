## Overview

JP Handwriting is a web app for practising Japanese hiragana by handwriting, built for vialab, a research lab at Ontario Tech. Most language apps teach characters by tapping multiple-choice answers, but writing a character by hand builds stronger recall. The app lets learners spell real words by writing each character themselves, and records how they learn for research.

## How It Works

Each word is shown as a picture with its English translation, and the learner spells it one hiragana character at a time on a drawing canvas. When they submit a character, the drawing is sent to the lab's handwriting-recognition model, which returns the character it recognized. That's filled into the answer, and the learner moves on to the next one.

## Features

1. ### Handwriting Canvas

   A whiteboard that works with mouse, touch and stylus, scaled correctly on every screen size. It includes a fix for page scrolling on phones while drawing.

2. ### Small Kana Support

   A toggle for chiisai (small) characters such as ゃ and っ, which the model recognizes as their full-size form and the app maps to the small version.

3. ### Hints When You're Stuck

   Learners can turn on a tracing overlay of the current character, hear the word pronounced with Japanese text-to-speech, reveal the romaji, or open a hiragana chart.

4. ### Research Data Collection

   Each participant gets an anonymous ID, and interactions are logged to Firebase Firestore: starting to draw, submitting a character, and using the audio and romaji hints. Both raw event logs and per-user learning data are stored, so the lab can analyze how people learn.
