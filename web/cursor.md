# 和聲揸fit人 - Backend & Database Integration Guide

## 1. Introduction

This document outlines the requirements for the backend server and database that will power the "和聲揸fit人" scorekeeping web application. The frontend is a self-contained React application that currently uses a mock in-memory database (`MockDB`) for development and demonstration.

To make the application production-ready, this mock database must be replaced with API calls to a real backend service connected to a Postgres database. This guide specifies the API endpoints the frontend expects, along with the required data structures.

## 2. Frontend Overview

- **Framework**: React with TypeScript
- **State Management**: React Context
- **Data Layer**: The `MockDB` class in `index.tsx` simulates all database interactions. The goal is to replace the methods within this class with `fetch` calls to the API endpoints defined below.
- **Authentication**: The frontend has a simple role-based access system. Standard users log in with their name and role. Admins access their panels via direct URL navigation (`/admin`, `/dashboard`). The backend should implement its own session/token management for security.

## 3. Database Schema

The backend should connect to a Postgres database with the following schema.

**Table 1: `game_marks`**
Stores the scores for each of the 24 groups.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `grp` | `VARCHAR(10)` | **PRIMARY KEY** | The unique group identifier (e.g., '藍1', '黑3'). |
| `game_marks` | `INTEGER` | `NOT NULL DEFAULT 0` | The score accumulated from various games. |
| `flag_marks` | `INTEGER` | `NOT NULL DEFAULT 0` | The score accumulated from occupying flag venues. |

**Table 2: `flag_status`**
Tracks which group currently occupies a flag venue.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `venue_name` | `VARCHAR(50)` | **PRIMARY KEY** | The name of the flag venue (e.g., 'S3', '鏡房'). |
| `occupied_by_grp` | `VARCHAR(10)` | `FOREIGN KEY (grp) REFERENCES game_marks(grp)` | The group currently occupying the venue. Can be `NULL` if unoccupied. |

**Table 3: `activity_logs`** (Recommended)
To support the real-time log view on the admin page, a logging table is necessary.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | `SERIAL` | **PRIMARY KEY** | Auto-incrementing log entry ID. |
| `timestamp` | `TIMESTAMPTZ` | `NOT NULL DEFAULT NOW()` | The time the event occurred. |
| `message` | `TEXT` | `NOT NULL` | A descriptive message of the action (e.g., "搶分Game: 藍1 gains 100, 紅2 loses 100"). |


## 4. Required API Endpoints

All endpoints should be prefixed (e.g., `/api`).

### 4.1. Marks Management

#### `GET /marks`
- **Description**: Retrieves the game and flag marks for all 24 groups.
- **Frontend Usage**: Powers the leaderboards on the Dashboard page.
- **Success Response (200 OK)**:
  ```json
  {
    "藍1": { "gameMarks": 1050, "flagMarks": 2 },
    "藍2": { "gameMarks": 950, "flagMarks": 0 },
    "...": "..."
  }
  ```

#### `GET /marks/{groupName}`
- **Description**: Retrieves the marks for a single, specified group.
- **Frontend Usage**: Used by "跟組EC" to check marks and by the "商店老闆" to see a group's available balance.
- **URL Parameters**:
  - `groupName`: The name of the group (e.g., `藍1`).
- **Success Response (200 OK)**:
  ```json
  {
    "gameMarks": 1200,
    "flagMarks": 5
  }
  ```

#### `POST /marks/update`
- **Description**: Updates the marks for one or more groups. This is a general-purpose endpoint for all mark-changing actions.
- **Frontend Usage**: Called by all game-playing and purchasing actions.
- **Request Body**: An array of mark update objects.
  ```json
  {
    "updates": [
      {
        "groupName": "藍1",
        "markType": "game",
        "change": 100,
        "reason": "搶分Game win vs 紅2"
      },
      {
        "groupName": "紅2",
        "markType": "game",
        "change": -100,
        "reason": "搶分Game loss vs 藍1"
      }
    ]
  }
  ```
- **Details**:
  - `markType` can be `"game"` or `"flag"`.
  - `change` is the delta (can be positive or negative).
  - `reason` is a descriptive string that should be stored in the `activity_logs` table.
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "updatedMarks": [
      { "groupName": "藍1", "newGameMarks": 1100 },
      { "groupName": "紅2", "newGameMarks": 900 }
    ]
  }
  ```
- **Error Response (400 Bad Request)**: For insufficient funds (e.g., in "人生遊戲" or the shop).
  ```json
  {
    "success": false,
    "error": "Insufficient marks for group 藍3 to bet 500."
  }
  ```

### 4.2. Settings Management

These settings are used to dynamically configure game points and shop items from the Admin panel.

#### `GET /settings`
- **Description**: Retrieves all configurable settings for games, venues, and shop items.
- **Frontend Usage**: Used by game and shop components to determine point values and prices.
- **Success Response (200 OK)**:
  ```json
  {
    "flagVenues": { "S3": 1, "S4": 1, "N1": 1, "N3": 1, "S6": 2, "S8": 2, "N5": 2, "鏡房": 3 },
    "games": {
        "乒乓波接龍": 50,
        "歌詞接龍": 250,
        "中大歷史知識問答": { "base": 100, "bonus": 50 },
        "人生遊戲": "BET",
        "圖片配對": { "最細": 200, "中": 100, "最大": 50 }
    },
    "skillCards": {
        "和聲揸fit人(1分佔領卡)": 100,
        "和聲揸fit人(2分佔領卡)": 200,
        "...": "..."
    }
  }
  ```

#### `PUT /settings`
- **Description**: Updates the application settings. The entire settings object is sent.
- **Frontend Usage**: Called when an admin saves changes on the Admin page.
- **Request Body**: The full settings object in the same format as the `GET /settings` response.
- **Success Response (200 OK)**:
  ```json
  {
    "success": true,
    "message": "Settings updated successfully."
  }
  ```

### 4.3. Activity Logs

#### `GET /logs`
- **Description**: Retrieves the most recent activity logs.
- **Frontend Usage**: Powers the real-time log view on the Admin page. For a true real-time experience, a WebSocket connection (`socket.io`, etc.) is recommended over polling this endpoint.
- **Query Parameters**:
  - `limit` (optional): Number of log entries to return (e.g., `?limit=50`).
- **Success Response (200 OK)**:
  ```json
  [
    "[10:35:15 PM] Shop purchase: 藍1 game marks -400. New total: 600",
    "[10:34:50 PM] 佔領 鏡房 (完Game): 黑3 flag marks +6. New total: 12",
    "[10:32:01 PM] Win 乒乓波接龍: 紫4 game marks +50. New total: 1050"
  ]
  ```
---
This guide provides a complete specification for the backend services required. By implementing these endpoints, the frontend application will function as designed with a persistent database.
