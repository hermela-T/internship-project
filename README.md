# Crop Recommendation System (CropSense)

A full-stack smart farming application that provides intelligent crop recommendations based on soil conditions and weather data. Powered by Google's Gemini AI, this platform helps farmers and agricultural enthusiasts make data-driven decisions for their land.

## 🌟 Features

- **AI-Powered Recommendations:** Utilizes the Google Gemini API to analyze soil metrics and weather data to suggest the most suitable crops.
- **User Authentication:** Secure signup and login system using JWT and bcrypt.
- **Modern User Interface:** A responsive, animated, and intuitive frontend built with React, Tailwind CSS, and Framer Motion.
- **Secure Data Storage:** User profiles and historical data are securely stored in MongoDB.

## 🛠️ Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS, Framer Motion, Lucide React
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **AI Integration:** Google GenAI SDK (`@google/genai`)
- **Authentication:** JSON Web Tokens (JWT), bcryptjs

## 📁 Project Structure

The project is structured as a monorepo for simplicity:
- `/frontend`: Contains all the React/Vite frontend code, components, and assets.
- `/server`: Contains the Node.js/Express backend, API routes, database models, and authentication logic.
- `package.json`: Manages dependencies and scripts for the entire full-stack application.

---

## 🚀 How to Implement and Run on Your Local Machine

Follow these steps to set up and run the project locally.

### 1. Prerequisites
Ensure you have the following installed on your machine:
- **Node.js** (v18 or higher)
- **MongoDB** (Either installed locally or a free MongoDB Atlas cluster URI)
- **Git** (optional, for cloning)

### 2. Installation
First, navigate to the project folder in your terminal and install all required dependencies:

```bash
npm install
```

### 3. Environment Variables Setup
Create a file named `.env` in the root directory of the project. Add the following configuration variables to it:

```env
# MongoDB Connection String (Replace with your actual local or Atlas URI)
MONGODB_URI=mongodb://localhost:27017/cropsense

# Secret key for signing JWT tokens (Use a strong, random string)
JWT_SECRET=your_super_secret_jwt_key_here

# Google Gemini API Key for AI recommendations
GEMINI_API_KEY=your_google_gemini_api_key_here
```
*(Note: You can get a free Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey))*

### 4. Running the Application (Development Mode)
To start the application, run the following command from the root directory:

```bash
npm run dev
```

This single command uses `tsx` to start the Express backend, which automatically serves the Vite frontend via middleware. 

### 5. Access the App
Open your web browser and navigate to:
**http://localhost:3000**

---

## 📦 Production Build

If you want to build the app for production deployment:

1. Build the frontend assets:
   ```bash
   npm run build
   ```
2. Start the production server:
   ```bash
   npm start
   ```

## 📝 License
This project is open-source and available under the MIT License.
