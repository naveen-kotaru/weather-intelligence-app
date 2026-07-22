# 🌤️ Enterprise Weather Intelligence App

An interactive, enterprise-grade Weather Intelligence and Operational Planning Advisory application built using React, Tailwind CSS, Vite, and the public Open-Meteo API. Deployed on Cloudflare Pages via direct GitHub integration.

---

## 📌 Project Overview
This application provides real-time meteorological insights, automated multi-day forecasting, and dynamic operational safety advisories for field teams based on live atmospheric triggers.

### Key Features
* **Geographic Search & Corporate Hub Quick-Links:** Instant location resolution using the Open-Meteo Geocoding API.
* **Real-time Meteorological Index:** Displays current ambient temperature, weather conditions, relative humidity, wind speed, and GPS coordinates.
* **AI & Operational Planning Recommendations:** Dynamic safety advisories linked directly to field operations and industrial safety compliance triggers.
* **7-Day Horizon Forecast:** Advanced multi-day operational visual cards showing high and low thermal ranges and condition codes.
* **Error Handling & Resiliency:** Robust handling of empty inputs, non-existent locations, and API failures.

---

## 📡 API Integrations
The application utilizes open-access, public APIs from Open-Meteo (no API keys required):

| API Name | Endpoint | Purpose |
| :--- | :--- | :--- |
| **Open-Meteo Geocoding API** | `https://geocoding-api.open-meteo.com/v1/search` | Converts city name into WGS84 latitude/longitude coordinates |
| **Open-Meteo Forecast API** | `https://api.open-meteo.com/v1/forecast` | Fetches current weather metrics and 7-day daily forecast data |

---

## ☁️ Cloudflare Pages Deployment Configuration
* **Framework Preset:** `Vite`
* **Build Command:** `npm run build`
* **Build Output Directory:** `dist`

---

## 🧪 Testing & Verification Protocol

| Test Case | Inputs | Expected Output | Verification Status |
| :--- | :--- | :--- | :--- |
| **Valid Search 1** | `London` | Renders 20°C, Partly Cloudy, 58% humidity, 9 km/h wind, 7-day forecast cards | **PASS** |
| **Valid Search 2** | `Tokyo` | Real-time index updates instantly with local Tokyo coordinates and metrics | **PASS** |
| **Error Handling** | `XyZ12399` | Displays user-friendly error banner: *"City not found. Please try again."* | **PASS** |

---

## 🔒 Security & Data Compliance
* **Data Sources:** Uses 100% public Open-Meteo data under CC BY 4.0.
* **Zero PII Exposure:** No customer names, employee records, or personal tracking used.
* **Credentials:** No private API keys, Gemini API keys, or GCP billing used.
