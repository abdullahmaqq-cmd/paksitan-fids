# Pakistan FIDS - Flight Telemetry Dashboard

I built this project during my frontend engineering internship as a modern, premium Flight Information Display System (FIDS) and real-time radar tracking dashboard focused on Pakistani airspace.

The application connects to the live **AirLabs Flights API** to display real-time aircraft coordinates, telemetry (speed, altitude, headings), and comprehensive arrivals/departures directories for major hubs across Pakistan.

---

## Key Features Implemented

*   **Real-time Radar Map**: Interactive, Leaflet-based airspace visualization displaying active flights flying over or connecting with Pakistan.
*   **Dynamic FIDS Boards**: Full arrivals and departures directory boards for major Pakistani airports (Karachi, Lahore, Islamabad, Peshawar, Multan, Sialkot, Faisalabad, Quetta) fetching live schedules.
*   **Interactive Status Filters**: Dynamic filter pills that let users filter schedules by status categories (*All Flights, Scheduled, En Route, Landed, Cancelled*) in real-time, persisting selections in URL query parameters.
*   **Detailed Flight Tracking Pages**: Detailed view pages featuring smooth animated geodesic flight trajectories, progress timelines, and live instrument panels.
*   **Barometric Altitude-Immune Auto-Landing**: Custom client-side auto-detection algorithm that flags arrivals as `Landed` when coordinates fall within 15km of the gate and speed drops below 80 KTS (solving barometric altimeter deviations at high-altitude airports like Islamabad).
*   **Secure API Key Configuration**: Separated API credentials from source code by implementing standard `.env` variables and ensuring they are secured in git.

---

## Tech Stack & Architecture

*   **Framework**: React (Vite-powered, fast HMR)
*   **Styling**: Modern, Apple-inspired clean white theme using Tailwind CSS and custom transitions
*   **Maps & Geometry**: React-Leaflet with custom map layers and spherical trigonometry vectors
*   **Data Fetching**: TanStack Query (React Query) for smart caching, request deduplication, and auto-refresh intervals
*   **CORS Bypass**: Custom Vite local development reverse proxy to bypass client-side CORS limitations on API tiers

---

## Local Setup & Installation

### 1. Clone the repository
```bash
git clone https://github.com/abdullahmaqq-cmd/paksitan-fids.git
cd paksitan-fids
```

### 2. Install dependencies
```bash
npm install
```

### 3. Setup your API Key
Create a `.env` file in the root directory and add your AirLabs API key:
```env
VITE_AIRLABS_API_KEY=your_airlabs_api_key_here
```

### 4. Run the development server
```bash
npm run dev
```
Open `http://localhost:5173/` in your browser.

### 5. Production build
To build and optimize the project for production:
```bash
npm run build
```
