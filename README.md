# Spice Garden Restaurant Website

Unit 8: Website Design & Development

## Quick Start (On Your Laptop)

### Step 1: Install Prerequisites
- Download and install **Node.js** from https://nodejs.org (LTS version)
- Download and install **VS Code** from https://code.visualstudio.com

### Step 2: Open Project in VS Code
- Open VS Code
- Click File > Open Folder
- Select the `spicegarden` folder

### Step 3: Install Dependencies
Open the terminal in VS Code (Ctrl + `) and run:
```bash
npm install
```

### Step 4: Create Environment File
```bash
copy .env.example .env
```
Edit .env and set your database details (or leave defaults for local testing).

### Step 5: Run the Server
```bash
npm start
```

### Step 6: View the Website
Open your browser and go to:
```
http://localhost:3000
```

## Project Structure
```
spicegarden/
├── public/                 (Frontend files)
│   ├── index.html          (Homepage)
│   ├── menu.html           (Menu page)
│   ├── about.html          (About Us page)
│   ├── reservations.html   (Booking page)
│   ├── contact.html        (Contact page)
│   ├── css/
│   │   └── style.css       (Custom styles)
│   └── js/
│       └── main.js         (Client-side JavaScript)
├── server/
│   └── server.js           (Node.js Express backend)
├── .env.example            (Environment variables template)
├── .gitignore              (Git ignore rules)
├── package.json            (Node.js dependencies)
└── README.md               (This file)
```

## Technologies Used
- **Frontend:** HTML5, CSS3, JavaScript (ES6+), Bootstrap 5
- **Backend:** Node.js, Express.js
- **Database:** MySQL (AWS RDS)
- **Security:** Helmet.js, express-validator, rate-limiting, CORS
- **Hosting:** AWS (EC2, S3, CloudFront, Route 53, ACM)
