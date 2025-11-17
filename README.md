# Smart Irrigation Backend

A modular and scalable backend for a smart irrigation system using Express, MQTT (Blynk), and TypeScript.

## Features

- **Modular Structure:** Code is organized into modules for better maintainability and scalability.
- **Environment Variable Validation:** Uses `schema-env` and `zod` to ensure all required environment variables are present and correctly typed.
- **MQTT Integration:** Connects to the Blynk MQTT broker to receive sensor data and send commands.
- **Automated Irrigation Logic:** Automatically controls a water pump based on soil moisture readings.
- **Express Server:** Provides a simple health check endpoint.

## Project Structure

```
/
├── .env.example
├── README.md
├── package.json
├── tsconfig.json
└── src/
    ├── app.ts                 # Main application entry point (Express server)
    ├── config/
    │   └── environment.ts     # Environment variable loading and validation
    └── modules/
        └── irrigation/
            ├── irrigation.controller.ts # Initializes the irrigation module
            └── irrigation.service.ts    # Handles all MQTT logic and communication
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- [npm](https://www.npmjs.com/)
- A Blynk account and an Auth Token for your device.

### 1. Installation

Clone the repository and install the dependencies:

```bash
git clone <your-repository-url>
cd smart-irrigation-backend
npm install
```

### 2. Environment Configuration

Create a `.env` file in the root directory by copying the example file:

```bash
cp .env.example .env
```

Now, open the `.env` file and add your Blynk Authentication Token:

```env
# .env

# Server Configuration
PORT=3000

# Blynk MQTT Configuration
BLYNK_HOST=blynk.cloud
BLYNK_AUTH_TOKEN=YOUR_BLYNK_AUTH_TOKEN_HERE
```

### 3. Running the Application

To run the application in development mode with live reloading:

```bash
npm run start
```

### 4. Building for Production

To compile the TypeScript code to JavaScript:

```bash
npm run build
```

This will create a `dist` folder. To run the compiled code:

```bash
npm run serve
```

## API Endpoints

- **`GET /`**: Health check endpoint. Returns a simple message indicating that the server is running.
```
Smart Irrigation Backend is running.
```

## How It Works

1.  **Server Initialization (`app.ts`):** The Express server starts and calls `initializeIrrigationSystem`.
2.  **Module Initialization (`irrigation.controller.ts`):** The controller initializes the irrigation service.
3.  **MQTT Connection (`irrigation.service.ts`):**
    - The service connects to the Blynk MQTT broker using the credentials from the `.env` file.
    - Upon a successful connection, it subscribes to the virtual pin topic for soil moisture (`v0`).
    - It listens for incoming messages on that topic.
4.  **Irrigation Logic (`irrigation.service.ts`):**
    - When a moisture value is received, it's compared against predefined thresholds (`MOISTURE_THRESHOLD`).
    - If the moisture is too low, it publishes a command (`'1'`) to the pump control virtual pin (`v1`) to turn the pump ON.
    - If the moisture is high enough, it publishes a command (`'0'`) to turn the pump OFF.
