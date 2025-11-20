Here is the **complete Markdown code** in one single block — ready to paste into a README.md:

---

````markdown
# Project Setup Guide

This repository contains **frontend** and **backend** folders.  
Follow the steps below to clone, set up, and run the project.

---

##  Step 1: Clone the Repository

```bash
git clone https://github.com/PECATHON/21_Works-on-my-machine.git
cd 21_Works-on-my-machine/PECATHON
````

You will see:

```
/backend
/frontend
```

---

#  Backend Setup

## Step 2: Navigate to Backend

```bash
cd backend
```

## Step 3: Install Dependencies

```bash
npm install
```

---

##  Step 4: Create `.env` File

Create a file named **.env** inside the `backend` folder:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/realworld
JWT_SECRET=your-super-secret-jwt-key-change-this
NODE_ENV=development
```

Replace:

* `YOUR_PASSWORD` → your PostgreSQL password
* `your-super-secret-jwt-key-change-this` → any strong random key

---

## Step 5: Setup the Database (PostgreSQL)

1. Install PostgreSQL → [https://www.postgresql.org/download/](https://www.postgresql.org/download/)
2. Create a database named **realworld**:

```sql
CREATE DATABASE realworld;
```

---

## Step 6: Run Prisma Commands

```bash
# Generate Prisma client
npx prisma generate

# Apply migrations
npx prisma migrate deploy

# (Optional) Seed database
npx prisma db seed
```

### Additional Migration (if needed)

```bash
npx prisma migrate dev --name add-voting-system
npx prisma generate
```

---

##  Step 7: Start Backend

```bash
npm start
```

Backend URL:

```
http://localhost:3000
```

---

# Frontend Setup

##  Step 1: Navigate to Frontend

```bash
cd frontend
```

## Step 2: Install Dependencies

```bash
npm install
```

##  Step 3: Start Frontend

```bash
npm start
```

Frontend will run on:

```
http://localhost:3001
```

(or whichever port React selects)

---

# All Done!


