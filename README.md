# Blood Bank Management System

A modern, responsive web-based Blood Bank Management System converted from a Java Swing desktop application. Built with vanilla HTML5, CSS3, and JavaScript (ES6+) with localStorage for data persistence. Deployable directly to GitHub Pages.

## Features

- **Donor Management**: Add, view, search, and delete donor records
- **Blood Stock Tracking**: Monitor inventory for all 8 blood groups (A+, A-, B+, B-, AB+, AB-, O+, O-)
- **Blood Requests**: Process requests with automatic stock validation and approval/denial
- **Dashboard**: Real-time statistics including total donors, total units, available blood groups, and low-stock alerts
- **Data Persistence**: All data stored locally in browser using localStorage
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **No Dependencies**: Zero external frameworks or libraries required

## Technologies Used

- **HTML5** - Semantic markup and structure
- **CSS3** - Modern styling with CSS custom properties, Flexbox, and Grid
- **Vanilla JavaScript (ES6+)** - Modular architecture with IIFE pattern
- **localStorage** - Client-side data persistence
- **GitHub Pages** - Static site hosting

## Project Structure

```
Blood-Bank-Management-System/
│
├── index.html           # Main HTML file
├── README.md            # This file
├── .gitignore           # Git ignore rules
│
├── css/
│   └── style.css        # Complete stylesheet
│
├── js/
│   ├── app.js           # Main application logic, navigation, modals, toasts
│   ├── donors.js        # Donor management module
│   ├── stock.js         # Blood stock management module
│   └── storage.js       # localStorage persistence layer
│
├── assets/
│   └── (icons and other local assets)
│
└── data/
    ├── donors.csv       # Sample donor data (reference)
    └── stock.csv        # Sample blood stock data (reference)
```

## Getting Started

### Running Locally

1. **Clone or download** this repository
2. **Open `index.html`** directly in any modern web browser
3. **No server required** - works as a standalone HTML file

> **Note**: For full functionality (especially localStorage), it's recommended to serve via a local server:
> ```bash
> # Using Python 3
> python -m http.server 8000
> 
> # Using Node.js (if available)
> npx serve
> 
> # Using PHP
> php -S localhost:8000
> ```
> Then open `http://localhost:8000` in your browser.

### Deploying to GitHub Pages

1. **Create a new repository** on GitHub (or use an existing one)
2. **Push this project** to the repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Blood Bank Management System"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
   git push -u origin main
   ```
3. **Enable GitHub Pages**:
   - Go to your repository on GitHub
   - Navigate to **Settings** → **Pages**
   - Under **Source**, select **Deploy from a branch**
   - Choose **main** branch and **/ (root)** folder
   - Click **Save**
4. **Access your site** at `https://YOUR_USERNAME.github.io/YOUR_REPO/`

The application will work correctly under a repository subpath (e.g., `https://username.github.io/repo-name/`) because all paths are relative.

## Data Persistence

This application uses **browser localStorage** for data persistence:

- **Storage Keys**:
  - `bloodBankDonors` - Array of donor objects
  - `bloodBankStock` - Object mapping blood groups to unit counts
  - `bloodBankInitialized` - Boolean flag for first-time initialization

- **Behavior**:
  - Data persists between page reloads and browser sessions
  - Data is **private to your browser and device**
  - Data is **NOT shared** between different users or devices
  - Clearing browser data (cookies/site data) will reset the application
  - Use the **"Reset to Sample Data"** button in the sidebar to restore original sample data

- **Sample Data**: On first visit, the application automatically initializes with fictional sample donors and stock levels.

## Limitations

| Limitation | Description |
|------------|-------------|
| **Local Only** | Data stored in localStorage is not synced across devices or users |
| **No Authentication** | No user accounts or access control |
| **Browser Storage Limits** | localStorage typically limited to 5-10MB |
| **No Concurrent Access** | Not designed for multi-user simultaneous access |
| **No Backup/Restore** | No built-in backup mechanism (manual CSV export possible via console) |
| **Static Deployment** | Cannot perform server-side operations or database queries |




---

**Built with ❤️ for the community**
