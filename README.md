# Blood Bank Management System

A modern, responsive web-based Blood Bank Management System converted from a Java Swing desktop application. Built with vanilla HTML5, CSS3, and JavaScript (ES6+) with localStorage for data persistence. Deployable directly to GitHub Pages.

## 📋 Features

- **Donor Management**: Add, view, search, and delete donor records
- **Blood Stock Tracking**: Monitor inventory for all 8 blood groups (A+, A-, B+, B-, AB+, AB-, O+, O-)
- **Blood Requests**: Process requests with automatic stock validation and approval/denial
- **Dashboard**: Real-time statistics including total donors, total units, available blood groups, and low-stock alerts
- **Data Persistence**: All data stored locally in browser using localStorage
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **No Dependencies**: Zero external frameworks or libraries required

## 🛠 Technologies Used

- **HTML5** - Semantic markup and structure
- **CSS3** - Modern styling with CSS custom properties, Flexbox, and Grid
- **Vanilla JavaScript (ES6+)** - Modular architecture with IIFE pattern
- **localStorage** - Client-side data persistence
- **GitHub Pages** - Static site hosting

## 📁 Project Structure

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

## 🚀 Getting Started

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

## 💾 Data Persistence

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

## ⚠️ Limitations

| Limitation | Description |
|------------|-------------|
| **Local Only** | Data stored in localStorage is not synced across devices or users |
| **No Authentication** | No user accounts or access control |
| **Browser Storage Limits** | localStorage typically limited to 5-10MB |
| **No Concurrent Access** | Not designed for multi-user simultaneous access |
| **No Backup/Restore** | No built-in backup mechanism (manual CSV export possible via console) |
| **Static Deployment** | Cannot perform server-side operations or database queries |

## 🎯 Original Java Application

This web application was converted from a Java Swing desktop application with the following structure:

| File | Description |
|------|-------------|
| `Main.java` | Entry point - creates BloodBank and launches MainFrame |
| `MainFrame.java` | Main GUI with 3 tabs: Donors, Blood Stock, Requests |
| `BloodBank.java` | Data management class with CSV file persistence |
| `Donor.java` | Donor data model with CSV serialization |
| `donors.csv` | Sample donor data |
| `stock.csv` | Sample blood stock data |

### Preserved Functionality

- ✅ Donor registration with validation (age 18-65, numeric phone, required fields)
- ✅ Donor listing with search by name, blood group, city
- ✅ Donor deletion with confirmation
- ✅ Blood stock display for all 8 blood groups with status indicators
- ✅ Add/remove stock units with validation
- ✅ Blood request processing with stock checking
- ✅ Automatic stock increment when donor added (1 unit)
- ✅ Dashboard statistics (total donors, units, groups, low stock)
- ✅ Data persistence (localStorage instead of CSV files)

## 📱 Responsive Breakpoints

- **Desktop**: ≥ 1024px - Full sidebar, multi-column stats grid
- **Tablet**: 768px - 1023px - Collapsible sidebar, 2-column stats grid
- **Mobile**: < 768px - Hidden sidebar with hamburger menu, single-column layout

## 🎨 Color Palette

| Color | Hex | Usage |
|-------|-----|-------|
| Primary | `#B91C1C` | Primary buttons, links, accents |
| Secondary | `#7F1D1D` | Darker accents |
| Background | `#F8FAFC` | Page background |
| Card | `#FFFFFF` | Card backgrounds |
| Text Primary | `#1F2937` | Main text |
| Text Secondary | `#6B7280` | Secondary text |
| Success | `#059669` | Success states, available stock |
| Warning | `#D97706` | Warning states, low stock |
| Danger | `#DC2626` | Error states, empty stock, delete actions |

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Original Java Swing application by the JAVA PBL team
- Converted to web application for broader accessibility and deployment flexibility
- Inspired by real-world blood bank management needs

---

**Built with ❤️ for the community**