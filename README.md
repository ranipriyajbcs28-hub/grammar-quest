# GRAMMAR QUEST

Standalone project folder for **Grammar Quest** (Tamil Nadu 10th Standard State Board / SSLC English grammar gaming platform), separated from `smart_cinema_ticket_hub`.

## Project Structure

- [`grammar-quest/`](./grammar-quest/) — **Web App (React + Vite + Vercel Serverless API + Supabase)**
  - Run locally:
    ```powershell
    cd grammar-quest
    npm install
    npm run dev
    ```
  - See `grammar-quest/README.md` for Supabase, Resend, and Vercel setup.

- [`grammar-quest-python/`](./grammar-quest-python/) — **Python App (Flask + SQLite/Supabase + Trained ML Emoji Guide)**
  - Run locally:
    ```powershell
    cd grammar-quest-python
    pip install -r requirements.txt
    python app.py
    ```
  - Opens at `http://127.0.0.1:5000/`. See `grammar-quest-python/README.md` for details.
