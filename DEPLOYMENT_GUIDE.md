# Production Deployment & Setup Manual
## AI-Powered Job Portal and Intelligent Recruitment Platform

This manual outlines step-by-step production deployment procedures for MongoDB Atlas, Google Gemini AI Studio, Cloudinary, Render (Backend API), and Vercel (Frontend Client).

---

### 1. MongoDB Atlas Configuration

1. Log in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a free **M0 Sandbox** or production cluster.
3. Under **Security > Database Access**:
   - Create a database user with Read/Write privileges (e.g. `jobportal_user`).
   - Store the password securely.
4. Under **Security > Network Access**:
   - Add IP Access: `0.0.0.0/0` (Allow access from anywhere for cloud deployment).
5. In **Clusters > Connect**:
   - Choose **Connect your application (Drivers)**.
   - Copy connection string:
     ```
     mongodb+srv://<username>:<password>@cluster0.abcde.mongodb.net/ai_job_portal?retryWrites=true&w=majority
     ```

---

### 2. Google Gemini API Setup

1. Navigate to [Google AI Studio](https://aistudio.google.com/).
2. Click **Get API key** and create a key in a new or existing Google Cloud project.
3. Copy your API Key: `AIzaSy...`
4. Set this key in your backend `.env` as `GEMINI_API_KEY`.
5. The backend automatically leverages `gemini-1.5-flash` for high-throughput, low-latency evaluations.

---

### 3. Cloudinary Asset Storage Setup

1. Register at [Cloudinary](https://cloudinary.com/).
2. On your Cloudinary Dashboard, copy:
   - **Cloud Name** (e.g. `du3xyzabc`)
   - **API Key** (e.g. `987654321098765`)
   - **API Secret** (e.g. `abcdef123456789`)
3. Set these values in `backend/.env`. If omitted, the platform seamlessly uses local disk storage in `backend/uploads/` as a safe fallback.

---

### 4. Backend Deployment on Render

1. Create an account on [Render](https://render.com/).
2. Click **New > Web Service** and connect your GitHub repository.
3. Configure the service:
   - **Name**: `ai-job-portal-api`
   - **Root Directory**: `backend`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Add Environment Variables in the Render Dashboard:
   - `NODE_ENV`: `production`
   - `PORT`: `10000`
   - `MONGO_URI`: *Your MongoDB Atlas connection URI*
   - `JWT_SECRET`: *A secure random 32+ character key*
   - `JWT_EXPIRES_IN`: `1d`
   - `JWT_REFRESH_SECRET`: *A secure random 32+ character key*
   - `JWT_REFRESH_EXPIRES_IN`: `7d`
   - `FRONTEND_URL`: *Your Vercel URL (e.g. `https://ai-job-portal.vercel.app`)*
   - `GEMINI_API_KEY`: *Your Google AI Studio Key*
   - `CLOUDINARY_CLOUD_NAME`: *Cloudinary Cloud Name*
   - `CLOUDINARY_API_KEY`: *Cloudinary API Key*
   - `CLOUDINARY_API_SECRET`: *Cloudinary API Secret*
5. Deploy Web Service and verify the health endpoint: `https://your-service.onrender.com/api/health`.

---

### 5. Frontend Deployment on Vercel

1. Log in to [Vercel](https://vercel.com/).
2. Click **Add New... > Project** and import the repository.
3. Configure project settings:
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Add Environment Variables:
   - `VITE_API_BASE_URL`: `https://your-service.onrender.com/api`
   - `VITE_SOCKET_URL`: `https://your-service.onrender.com`
5. Click **Deploy**. Vercel will build and serve your global CDN deployment.

---

### 6. Local Quick Start & Verification

To run both backend and frontend locally:

1. **Seed Initial Database**:
   ```bash
   cd backend
   npm run seed
   ```

2. **Start Backend Server**:
   ```bash
   cd backend
   npm run dev
   # Live at http://localhost:5000
   ```

3. **Start Frontend Client**:
   ```bash
   cd frontend
   npm run dev
   # Live at http://localhost:5173
   ```

4. **Demo Evaluation Accounts**:
   - **Candidate**: `candidate@example.com` / `Candidate@123456`
   - **Recruiter**: `recruiter@techcorp.com` / `Recruiter@123456`
   - **Admin**: `admin@jobportal.com` / `Admin@123456`
