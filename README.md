# Country Currency & Exchange API

This is a RESTful API built with Node.js, Express, and Sequelize that fetches country and currency exchange data from external sources, caches it in a MySQL database, and provides CRUD operations and a summary status.

## Features

-   Fetches and combines data from `restcountries.com` and `open.er-api.com`.
-   Caches all data in a MySQL database.
-   Calculates an `estimated_gdp` for each country.
-   Provides endpoints to refresh data, get all countries (with filtering/sorting), get a single country, and delete a country.
-   Generates and serves a dynamic summary image (`/countries/image`) showing an overview of the data.
-   Provides a status endpoint (`/status`) with total countries and the last refresh timestamp.

## Tech Stack

-   **Backend:** Node.js, Express.js
-   **Database:** MySQL
-   **ORM:** Sequelize
-   **HTTP Client:** Axios (for fetching from external APIs)
-   **Image Generation:** `node-canvas`
-   **Environment:** `dotenv`

## Prerequisites

-   [Node.js](https://nodejs.org/) (v16 or later)
-   [MySQL Server](https://dev.mysql.com/downloads/mysql/) running
-   A new, empty MySQL database (e.g., `country_api`)

## Setup & Installation

1.  **Clone the repository:**
    ```bash
    git clone <your-repo-url>
    cd <your-repo-name>
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```
    *Note: `node-canvas` may have system-level dependencies (like `cairo`, `pango`, `libjpeg`). Please see the [node-canvas documentation](https://www.npmjs.com/package/canvas#compiling) for platform-specific installation instructions if `npm install` fails.*

3.  **Create your database:**
    Open your MySQL client and run:
    ```sql
    CREATE DATABASE IF NOT EXISTS country_api;
    ```

4.  **Set up environment variables:**
    Create a `.env` file in the root of the project and add the following, replacing the placeholder values:
    ```.env
    # Server Configuration
    PORT=3000

    # MySQL Database Connection
    DB_HOST=localhost
    DB_USER=root
    DB_PASS=your_mysql_password
    DB_NAME=country_api
    DB_DIALECT=mysql
    ```

## Running the Application

### Development Mode

This command uses `nodemon` to automatically restart the server on file changes.

```bash
npm run dev