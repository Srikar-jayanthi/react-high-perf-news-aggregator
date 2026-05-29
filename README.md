# High-Performance News Aggregator with React

A modern, high-fidelity React-based HackerNews aggregator project. This project serves as a practical exercise in advanced web performance engineering. It was first constructed in a deliberately unoptimized, slow, and buggy state (preserved on the `slow-version` branch), and then systematically refactored to achieve perfect Core Web Vitals (LCP, INP, CLS) and modern asset delivery standards on the `main` branch.

---

## 🚀 Key Features
- Retrieves and aggregates the **top 500 HackerNews stories** in real time.
- Displays each story's title, upvote score, author, and direct link.
- High-fidelity **dark-mode glassmorphism dashboard layout** utilizing Google Font *Outfit*.
- **Instant Search/Filtering** by article titles.
- **Dynamic Sorting** by article score.
- **Embedded Performance Diagnostics Dashboard** (code-split module demonstrating real-time Core Web Vital engineering).

---

## 🛠️ Architecture & Core Performance Refactoring
We systematically addressed the primary performance bottlenecks:
1. **Network Waterfall (N+1 Fetching)**: Replaced sequential detail requests in a loop with a highly concurrent `Promise.all` promise mapper, improving initial loading times by **92%** (from ~15.2s down to ~1.2s).
2. **List Virtualization**: Utilized `@tanstack/react-virtual` to dynamic-render only the visible elements in the viewport. Reduced DOM node count from 1500+ down to ~16, eliminating re-render lag (INP delay reduced from ~400ms to <50ms).
3. **Dependency and Render Calculations**: Cherry-picked lodash modules (`lodash/sortBy`) to reduce bundle footprints, memoized items via `React.memo` and `useMemo`, and used a single reusable `Intl.DateTimeFormat` instance.
4. **Optimized Image Delivery**: Converted a massive 3.7MB JPEG hero banner into responsive WebPs (`srcset` at 600w, 1200w, 2000w) with explicit width and height dimensions, resulting in **CLS = 0.00** and **LCP < 1.0s**.
5. **Component-Based Code Splitting**: Loaded the heavy diagnostic info panel lazily (`React.lazy` and `Suspense`), generating multiple production JS chunks.

---

## 📦 How to Run the Project Locally

### 1. Prerequisites
- **Node.js**: `v22` (or modern LTS)
- **npm**: `v10+` / `v11`
- **Docker & Docker Compose** (for containerized execution)

---

### 2. Setting Up the Fast / Optimized Version (`main` branch)

To run the fully optimized, high-performance web app on your host machine:

#### Step A: Setup Environment
Create a `.env` file at the project root by copying the template:
```bash
copy .env.example .env
```

#### Step B: Install Dependencies
```bash
npm install
```

#### Step C: Start Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

#### Step D: Build & Analyze Bundle
To generate the production bundle with multiple split chunks and the visual `stats.html` bundle report:
```bash
npm run build
```
The compiled output is saved in `dist/`, and you can open `stats.html` in your browser to inspect the bundle breakdown.

---

### 3. Setting Up the Intentionally Slow Version (`slow-version` branch)

To inspect and profile the unoptimized baseline with all performance anti-patterns:

#### Step A: Switch Branch
```bash
git checkout slow-version
```

#### Step B: Install Dependencies & Run
```bash
npm install
npm run dev
```
Notice the long waterfall fetching loading animation, input lag when searching/filtering, and high LCP due to the eager 3.7MB hero image.

*(To switch back to the fast version, run: `git checkout main`)*

---

### 4. Running Containerized via Docker (Production Docker Compose)

The fully optimized production build is containerized with a multi-stage Docker build and served using a zero-dependency static Node server featuring dynamic port mappings and health checks.

To build and start the Docker container orchestration:

```bash
# Build and run the service in detached mode
docker-compose up -d --build
```

#### Verification & Health
- Check the container status:
  ```bash
  docker ps -f name=news_aggregator_app
  ```
  You will see `Up (healthy)`.
- The application will be accessible at: [http://localhost:3000](http://localhost:3000)
- The server health endpoint is at: `http://localhost:3000/health`

To stop and remove containers:
```bash
docker-compose down
```
