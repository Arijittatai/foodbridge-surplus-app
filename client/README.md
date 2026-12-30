# 🍲 FoodBridge — Surplus Food Sharing Platform

Full-stack MERN web application that connects food donors with NGOs to reduce food waste. Donors can post surplus food listings, track live claim alerts, and verify pickups with OTP; NGOs can browse available food, claim listings, and get a 4-digit pickup OTP.

## Tech Stack
- **Frontend:** React, Vite, React Router, Axios, Socket.IO Client
- **Backend:** Node.js, Express.js, Mongoose, JWT Authentication, Socket.IO
- **Database:** MongoDB Atlas

## Features
- Role-based authentication (`donor` and `ngo`) with case-sensitive `authorize` middleware
- Donor Dashboard: post surplus food (`veg`, `non-veg`, `mixed`), delete available posts, load active claims, and verify 4-digit OTP to mark `picked_up`
- NGO Food Feed: view available food, claim listings, and receive pickup OTP
- Realtime notifications via Socket.IO (`food:claimed` and role rooms)
- Clean session handling on logout and 401 responses

## Project Structure
```text
food-surplus-app/
├── client/          # React + Vite frontend
└── server/          # Express + Mongoose backend