# MongoDB Atlas Setup Guide — MedicureTour Backend

1. **Create a Cluster**:
   - Sign in to [MongoDB Atlas](https://cloud.mongodb.com/) and create a cluster (M0 Free or Dedicated) in a region near India / your API hosting region (e.g. `ap-south-1` Mumbai).
2. **Create a Database User**:
   - Go to **Database Access** → **Add New Database User**.
   - Use **Password** authentication, assign read/write access to the `medicuretour` database, and store the password securely.
   - If the password contains special characters (`@`, `:`, `/`, `?`, `#`), URL-encode them before placing them in `MONGODB_URI`.
3. **Configure Network Access**:
   - Go to **Network Access** → **Add IP Address**.
   - Add your local development IP (and your backend hosting provider's outbound IPs when deploying).
4. **Configure `backend/.env`**:
   - Copy `backend/.env.example` to `backend/.env` (never commit `backend/.env` to Git).
   - Set `MONGODB_URI` using the Node.js driver connection string from Atlas **Connect → Drivers**:
     ```env
     MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/medicuretour?retryWrites=true&w=majority&appName=MedicureTour
     ```
   - Set a strong random `JWT_SECRET` (at least 32–64 characters) and `CORS_ORIGIN` including `http://localhost:5173` and `https://medicuretour-2a6g.vercel.app`.
5. **Verify Connection**:
   - Start the backend (`npm run dev` inside `backend/`) and check:
     - `GET http://localhost:5000/health` → expects `"database": { "connected": true, "state": "connected" }`.
     - `GET http://localhost:5000/health/ready` → expects HTTP `200`.
