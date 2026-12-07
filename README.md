# Appointment Booking System Backend

## Project Overview
The Appointment Booking System is a backend application developed using Node.js, Express.js, TypeScript, and MongoDB. It allows users to register, log in, create appointments, view appointments, update appointments, and cancel appointments.

## Technologies Used
- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs
- Postman

## Features
- User registration and login
- Password hashing
- JWT-based authentication
- Create appointments
- View all user appointments
- View appointment details
- Update appointments
- Cancel appointments
- Check available appointment slots

## Installation

1. Clone the repository.
2. Install dependencies:

   `npm install`

3. Create a `.env` file in the root directory and configure:

   - `PORT`
   - `MONGO_URI`
   - `JWT_SECRET`

4. Start the development server:

   `npm run dev`

## Build

Run the following command:

`npm run build`

## API Base URL

`http://localhost:5000`

## API Endpoints

### Authentication
- POST `/api/auth/signup`
- POST `/api/auth/login`

### Appointments
- POST `/api/appointments`
- GET `/api/appointments`
- GET `/api/appointments/:id`
- PUT `/api/appointments/:id`
- PATCH `/api/appointments/:id/cancel`
- GET `/api/appointments/available-slots?date=YYYY-MM-DD`

Appointment endpoints require JWT authentication.

## Author
BE Information Science and Engineering Student