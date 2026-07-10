# GrowEasy CRM — AI-Powered CSV Importer

[![Tech Stack](https://img.shields.io/badge/Stack-Next.js%2015%20%7C%20Express%20%7C%20TypeScript-blue.svg)](https://nextjs.org)
[![AI Engine](https://img.shields.io/badge/AI%20Engine-Groq%20Llama%203.3-orange.svg)](https://groq.com)
[![Build Status](https://img.shields.io/badge/Build-Passing-brightgreen.svg)]()
[![License](https://img.shields.io/badge/License-MIT-green.svg)](https://opensource.org/licenses/MIT)

An intelligent, AI-powered CSV importer built for the **GrowEasy Software Developer Assignment** (Internship Submission).

This application allows users to upload CSV files containing lead information in **any arbitrary column layout or structure** (e.g. Facebook Lead Exports, Google Ads Exports, manually created spreadsheets). The backend passes data in batches to **Groq AI (running `llama-3.3-70b-versatile`)**, which dynamically maps, cleans, and structures fields into the standardized GrowEasy CRM lead schema.

---

## 🚀 Key Features Implemented

### Core Requirements
- **🧠 Groq AI Integration**: Built-in mapping engine utilizing the ultra-fast Groq API (`llama-3.3-70b-versatile` model) to extract structured fields out of raw, unpredictable CSV data.
- **📥 Drag & Drop Uploader**: Clean drag-and-drop file upload zone with hover animations and file validations.
- **📋 Zero-AI Preview Table**: Instantly parses and displays a grid preview of the CSV data client-side before any API calls are made to conserve AI token costs.
- **📊 Batch-by-Batch Processing**: Processes large CSV lists in robust batches of 25 records to prevent token overflow.
- **✅ Strict Post-AI Validation**: Zod-based parser sanitizes AI output, formats dates, assigns fallback status values, and skips records missing both email and mobile numbers.

### Bonus / Advanced Features (Developer Evaluation)
- **⚡ SSE Progress Streaming**: Server-Sent Events stream real-time batch-by-batch progress updates to the frontend, complete with active count status.
- **🗲 Table Virtualization**: Uses virtualized rendering in tables to support thousands of rows with high-performance 60fps scrolling.
- **🔄 Exponential Backoff Retry**: Automatic client-and-server retry logic to handle rate-limiting (429) or transient API failures gracefully.
- **🌙 Theme Mode Switcher**: Premium dark-first glassmorphic UI, with a toggle for light mode.
- **🧪 Unit Testing**: Validates backend logic with a native Node.js test suite for parsing, batching, and schema validation.
- **🐳 Docker Compose Setup**: Single-command containerized spin-up for both services.

---

## 📋 CRM Fields Specification

The AI extractor validates and structures fields according to these rules:

| Field | Type | Rules & Allowed Values |
| :--- | :--- | :--- |
| `created_at` | Date | Must be a JS convertible date string (`new Date(created_at)`) |
| `name` | String | Lead full name |
| `email` | String | Primary email address |
| `country_code` | String | Country phone prefix (e.g. `+91`) |
| `mobile_without_country_code` | String | Clean phone number without prefix |
| `company` | String | Company name |
| `city` | String | City location |
| `state` | String | State/Region |
| `country` | String | Country name |
| `lead_owner` | String | Lead owner email |
| `crm_status` | Enum | Must be one of: `GOOD_LEAD_FOLLOW_UP`, `DID_NOT_CONNECT`, `BAD_LEAD`, `SALE_DONE` |
| `data_source` | Enum | Must be one of: `leads_on_demand`, `meridian_tower`, `eden_park`, `varah_swamy`, `sarjapur_plots` (or blank if unconfident) |
| `crm_note` | String | Notes, remarks, plus extra phone numbers or emails appended if multiples exist |
| `possession_time` | String | Real estate/property possession timeline |
| `description` | String | Generic notes or comments |

---

## ⚙️ Local Machine Setup Guide

Follow the instructions below to set up and run the project locally.

### Prerequisites
- **Node.js** 18+ (tested on v20+)
- **Groq API Key**: Get a key instantly on the [Groq Console](https://console.groq.com/) (free tier available).

---

### Method 1: Traditional Local Setup (Recommended)

#### 1. Clone the repository
```bash
git clone <your-repository-url>
cd s
```

#### 2. Configure Environment Variables

**For the Backend:**
Create a `.env` file in the `backend` directory (copying the template from the root `.env.example`):
```bash
cp .env.example backend/.env
```
Open `backend/.env` and update it with your Groq API Key:
```env
GROQ_API_KEY=gsk_your_actual_groq_api_key_here
PORT=8000
```

**For the Frontend:**
Create a `.env` file in the `frontend` directory (copying the template from `frontend/.env.example`):
```bash
cp frontend/.env.example frontend/.env
```
Open `frontend/.env` and update it with the backend API URL:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

#### 3. Run the Backend Server
```bash
cd backend
npm install
npm run dev
```
The backend server runs at `http://localhost:8000`.

#### 4. Run the Frontend App
In a separate terminal window:
```bash
cd frontend
npm install
npm run dev
```
The frontend dev server runs at `http://localhost:3000`.

Open [http://localhost:3000](http://localhost:3000) in your web browser.

---

### Method 2: Running with Docker Compose (Zero Setup)

Ensure you have Docker installed and running, then execute:

```bash
# Set your Groq API Key environment variable
export GROQ_API_KEY=gsk_your_actual_groq_api_key_here

# Spin up both containers
docker-compose up --build
```
- **Frontend**: [http://localhost:3000](http://localhost:3000)
- **Backend**: [http://localhost:8000](http://localhost:8000)

---

## 🧪 Running Unit Tests

To run the backend unit tests validating parsing, validators, and AI retry logic:

```bash
cd backend
npm run test
```
This uses the native Node.js test runner on TypeScript files.

---

## 📡 API Documentation

### `POST /api/import`
Uploads a CSV file for AI mapping and CRM conversion.

- **Content-Type**: `multipart/form-data`
- **Query Parameters**:
  - `stream` (optional): Set to `true` to receive progress updates via **Server-Sent Events (SSE)**.
- **Request Body**:
  - `file`: CSV file (max 10MB)

**Response Format (`stream=false`):**
```json
{
  "success": true,
  "data": {
    "records": [
      {
        "created_at": "2026-05-13 14:20:48",
        "name": "John Doe",
        "email": "john.doe@example.com",
        "country_code": "+91",
        "mobile_without_country_code": "9876543210",
        "company": "GrowEasy",
        "city": "Mumbai",
        "state": "Maharashtra",
        "country": "India",
        "lead_owner": "test@gmail.com",
        "crm_status": "GOOD_LEAD_FOLLOW_UP",
        "crm_note": "Rescheduled meeting demo",
        "data_source": "leads_on_demand",
        "possession_time": "",
        "description": ""
      }
    ],
    "skipped": [],
    "totalImported": 1,
    "totalSkipped": 0
  }
}
```

### `GET /api/health`
Returns health check status.

---

## 📂 Project Directory Structure

```
├── frontend/                   # Next.js 15 App (React 19)
│   ├── src/
│   │   ├── app/                # Pages, themes, and global styles
│   │   ├── components/         # Tables, virtualizers, loaders, and forms
│   │   ├── hooks/              # SSE and import custom hooks
│   │   └── lib/                # API client, local parser, types
│   ├── .env.example            # Frontend environment template
│   ├── .env                    # Local frontend environment config
│   └── ...
│
├── backend/                    # Express Server (TypeScript)
│   ├── src/
│   │   ├── routes/             # Express API router
│   │   ├── services/           # CSV parser, Groq extractor, validator
│   │   ├── prompts/            # System instruction & extraction prompts
│   │   ├── types/              # Schemas and Zod definitions
│   │   └── utils/              # Batch processor, retry wrapper, and logger
│   ├── .env                    # Local backend environment config (ignored)
│   └── ...
│
├── docker-compose.yml          # Container orchestration config
├── .env.example                # Shared environment variable template
└── README.md                   # Project documentation
```

---

## 📄 License
This project is licensed under the MIT License.
