JIET Placement Portal 🎓💼

A comprehensive, full-stack web application designed to streamline the recruitment process for the Training and Placement Cell at JIET. Built to manage student portfolios, track technical skills, and schedule campus interview drives efficiently.
🚀 Features
Admin Control Center

    Dashboard Analytics: Track total registered students and active campus recruitment drives at a glance.

    Student Management: Register new students, assign batches, and maintain detailed academic records.

    Interview Scheduling: Post upcoming job opportunities, including company name, specific job roles (e.g., "Frontend Developer", "Java Developer"), and skill tags.

    Result Tracking: Allocate students to specific interview slots and update their application status (Pass, Fail, On Hold, Not Attended).

    Data Export: Secure, one-click CSV download of all student data and interview records (exclusive to Admins).

Student Portal

    Custom Profiles: Personalized dashboard displaying current placement status and batch information.

    Skill Tracking: Interactive UI to add and manage technical skills (e.g., React, Node.js, DSA).

    Opportunity Board: Browse upcoming company visits, view required job roles/tags, and apply for interviews directly.

🛠️ Tech Stack

    Frontend: EJS (Embedded JavaScript), HTML5, CSS3, Bootstrap 5

    Backend: Node.js, Express.js

    Database: MongoDB (with Connect-Mongo for session storage)

    Authentication: Passport.js (Local Strategy for secure Email/Password login)

    Styling: Custom UI theme matching academic branding (Maroon & White)

⚙️ Installation & Setup

    Clone the repository:
    Bash

    git clone <your-repo-link>
    cd placement-portal

    Install dependencies:
    Bash

    npm install

    Configure Environment Variables:
    Create a .env file in the root directory and add your MongoDB URI and Session Secret:
    Code snippet

    PORT=8000
    MONGODB_URI=your_mongodb_connection_string
    SESSION_SECRET=your_secret_key

    Start the server:
    Bash

    npm start

    The server will run on http://localhost:8000