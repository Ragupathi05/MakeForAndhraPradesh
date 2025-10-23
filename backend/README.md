// Backend setup instructions for Windows

1. Install MongoDB Community Edition:
   - Download from: https://www.mongodb.com/try/download/community
   - Run the installer and follow the instructions (choose "Complete" setup, keep default settings).
   - After installation, MongoDB will run as a Windows service by default.

2. Open a terminal in the backend folder:
   cd backend

3. Initialize a new Node.js project:
   npm init -y

4. Install required packages:
   npm install express mongoose bcryptjs jsonwebtoken cors dotenv multer

   - express: Web server framework
   - mongoose: MongoDB object modeling
   - bcryptjs: Password hashing
   - jsonwebtoken: JWT authentication
   - cors: Enable cross-origin requests
   - dotenv: Manage environment variables
   - multer: File uploads (for photos)

5. To start the backend server (after code is ready):
   node index.js

6. If you need to stop MongoDB service:
   - Open Services app in Windows, find "MongoDB", right-click and stop/start as needed.

7. If you have any issues, let me know!
