# 🛡️ CyberShield – Intelligent URL Security Scanner

CyberShield is a web-based URL security scanner designed to identify suspicious URL patterns and help users understand potential online threats.

It analyzes different URL characteristics and generates a risk score with detailed warnings to make security awareness easier.

## 🚀 Key Features

- **URL Risk Analysis:** Evaluates URLs using multiple security checks.
- **Risk Score:** Generates a risk score from 0 to 100.
- **Risk Classification:** Categorizes results as Low, Medium, or High Risk.
- **Suspicious Pattern Detection:** Checks for suspicious keywords, IP-based URLs, URL shorteners, embedded credentials, and more.
- **Lookalike Domain Detection:** Identifies potentially misleading domains resembling known brands.
- **Risk Breakdown:** Displays detected indicators and warnings.
- **Scan History:** Keeps a record of recent scans.
- **Downloadable Reports:** Allows users to download scan reports.
- **Responsive Dashboard:** Provides a modern interface with clear visual risk indicators.

## 🧰 Tech Stack

| Technology | Purpose |
|---|---|
| HTML | Website structure |
| CSS | Styling and dashboard design |
| JavaScript | Frontend functionality |
| Python | Backend processing |
| Flask | Backend API |
| Flask-CORS | Frontend-backend communication |

## ⚙️ Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Open the project folder

```bash
cd CyberShield
```

### 3. Install dependencies

```bash
pip install flask flask-cors
```

### 4. Start the backend

```bash
python backend/app.py
```

The backend will run locally at:

`http://127.0.0.1:5000`

### 5. Open the frontend

Open `index.html` in your browser and start scanning URLs.

## 🔍 How It Works

1. The user enters a URL.
2. JavaScript sends the URL to the Flask backend.
3. The backend validates and analyzes its structure.
4. Multiple security checks identify suspicious indicators.
5. A risk score and risk classification are generated.
6. The frontend displays the results and saves the scan in history.

## 🎯 Project Objective

The objective of CyberShield is to promote safer browsing by helping users recognize potentially suspicious URLs through automated URL pattern analysis.

## ⚠️ Disclaimer

CyberShield performs heuristic URL analysis. Its results are indicators, not a guarantee that a website is safe or malicious. It does not replace professional security tools or a complete website security assessment.

## 👥 Team

**Project:** CyberShield  
**Team Size:** 2 Members  
**Team Members:** Add all four team members' names here.

---

*Built as a cybersecurity project to promote awareness of suspicious URLs and safer browsing practices.*
