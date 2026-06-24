# NetVelocity 🚀

NetVelocity is a high-performance, commercial-grade internet speed test application built on Next.js 15 (App Router) and TypeScript. Drawing inspiration from the minimalism and ease of use of Fast.com, NetVelocity delivers precision bandwidth testing, beautiful metrics visualization, and responsive dark/light modes under a clean, premium blue-and-white theme.

Live speed tests are performed directly against high-capacity Cloudflare CDN edge infrastructure to guarantee accuracy and near-zero latency.

---

## Key Features

- ⏱️ **Real-Time Speed Calculations:** Download and upload speeds are calculated via streaming fetch endpoints, using asymmetric exponential moving average (EMA) smoothing and dynamic time-based ramp factors to simulate a physical, smooth needle-climb gauge.
- ⚡ **Instant Upload Start:** Dynamic upload chunk sizing (scaling from 250 KB to 4 MB) and specialized CORS preflight bypass techniques allow uploads to begin measuring instantly with zero latency.
- 📡 **Background Latency & Jitter Measurement:** Latency pings are run in parallel using a staggered HTTP HEAD request queue during the connection analysis phase, saving test time while ensuring statistical accuracy.
- 🎨 **Premium Aesthetic & Micro-animations:**
  - Modern typography using Google Fonts (Space Grotesk, Inter).
  - Responsive dark/light mode toggle with state persistence.
  - Floating heartbeat attribution badge.
  - Highly visible status indicator pill-badges with glowing, pulsing LEDs representing the active test phase.
- 📊 **Detailed Post-Test Metrics & Analytics:**
  - Responsive charts plotting download/upload speed over time using Recharts.
  - Quality badges assessing connection suitabilities (4K Streaming, Gaming, Remote Work).
  - Detailed connection analytics including ISP detection, city location, browser agent info, and connection type.
  - Local history tracker to compare past speed test results.

---

## Technology Stack

- **Framework:** Next.js 15 (App Router, Turbopack)
- **Language:** TypeScript
- **Styling:** Tailwind CSS, Lucide Icons, Framer Motion
- **State Management:** Zustand
- **Charts:** Recharts
- **HTTP Client:** Fetch API (with custom abort controller boundaries)
- **Deployment:** Optimized for Vercel, Netlify, or self-hosted environments

---

## Getting Started

### Prerequisites

- Node.js (v18.0.0 or higher)
- npm or yarn

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/Shashi0103/NetVelocity.git
   cd NetVelocity/netvelocity-app
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Architecture

- **Speed Test Service:** Implements progressive measurement pipelines with localized `AbortControllers` to cleanly terminate streams and prevent bandwidth leakage between phases.
- **Zustand State Store:** Manages current phase (`idle`, `connecting`, `download`, `upload`, `analyzing`, `done`), live metric averages, client OS/device details, and test history.
- **Hydration Guards:** Follows Next.js SSR hydration best practices to prevent flash of unstyled content (FOUC) and hydration mismatches.

---

Made with ❤️ by [Shashi Kumar Sahu](https://github.com/Shashi0103)
