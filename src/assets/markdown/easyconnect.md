## Overview

EasyConnect is a remote desktop control app built at Hackville 2023. People who aren't comfortable with computers are often much more at home on their phones, so EasyConnect lets them control their desktop from their phone with simple buttons and sliders.

## How It Works

The system has three parts that talk over WebSockets:

```
Mobile app  --command-->  Socket.IO server  --command-->  Desktop app
```

1. The **desktop app** (Python, Tkinter UI) starts a session with a username and password, and reports its current volume and brightness to the server.
2. The **mobile app** (React Native) connects using the same credentials. The server checks them and pairs the phone with that desktop.
3. From then on, every tap on the phone is sent as a command. The **Node.js + Socket.IO server** checks the credentials again and relays it only to the paired desktop, which runs it.

## Features

1. ### System Controls

   Sliders for volume and brightness that start at the desktop's real values and adjust it live.

2. ### One-Tap Macros

   Tiles that act on the desktop: playing a song on YouTube or Spotify, opening VS Code, and searching Wikipedia. The browser actions are automated with Selenium.

3. ### Built for Beginners

   Large, simple controls on the phone, so someone who struggles with a mouse and keyboard can still get things done on their computer.
