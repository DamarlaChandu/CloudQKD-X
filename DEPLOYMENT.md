# DEPLOYMENT Guide for CloudQKD-X

This document provides a comprehensive step-by-step guide for deploying the CloudQKD-X frontend and backend together to Render.

## 1. Prerequisites
Before you begin, ensure you have the following:
- A GitHub account
- A Render account (https://render.com)
- An IBM Quantum token (create one at https://quantum-computing.ibm.com/)

## 2. Environment Setup
- Clone the CloudQKD-X repository:
  ```bash
  git clone https://github.com/DamarlaChandu/CloudQKD-X.git
  cd CloudQKD-X
  ```
- Install dependencies:
  ```bash
  npm install # For frontend
  cd backend
  npm install # For backend
  ```
- Create a `.env` file for both frontend and backend with the necessary configurations.

## 3. Database Configuration
- Set up your database on Render:
  - Create a new PostgreSQL database in your Render dashboard.
  - Update your `.env` files in both frontend and backend with the database connection string.

## 4. Deployment Steps Using GitHub Actions
- Ensure you have a `deployment.yml` in your `.github/workflows` directory:
  ```yaml
  name: Deploy to Render

  on:
    push:
      branches:
        - main

  jobs:
    deploy:
      runs-on: ubuntu-latest

      steps:
      - name: Checkout code
        uses: actions/checkout@v2

      - name: Set up Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '14'

      - name: Install dependencies
        run: |
          npm install
          cd backend
          npm install

      - name: Deploy to Render
        run: |
          # Add your Render CLI commands here.
  ```

## 5. Monitoring and Troubleshooting
- Use the Render dashboard to monitor your application.
- Check logs for errors:
  - Navigate to your service in Render and check the logs.

## 6. Alternative Deployment Options
- You can also deploy using Docker containers or through other cloud providers (e.g., Heroku, AWS). Follow respective documentation for each provider.

---

### Date: 2026-04-21
### Author: DamarlaChandu