# VolunMatch

A volunteer opportunity management platform developed as a Web Programming I team project at Antonine University (Fall 2026). It connects volunteers with organizers and supports the volunteering workflow from application to attendance tracking.

**Team:** Batoul Atris and Reem Alashkar.

## Features

- Volunteer registration and role-based login sessions.
- Browse opportunities, view shifts, and submit applications.
- Track application status, volunteering history, and total hours.
- Organizer dashboards for publishing and managing opportunities and shifts, reviewing applications, and recording attendance.
- Optional email broadcasts when a new opportunity is published.

## Technologies and architecture

JavaScript, Node.js, Express, EJS, HTML, CSS, MySQL, mysql2, express-session, and Nodemailer.

The application separates its presentation, business logic, and data access layers:

| Directory | Responsibility |
| --- | --- |
| `PL/` | Express server, routes, EJS views, styles, and images |
| `BLL/` | Application rules and workflow services |
| `DAL/` | Parameterized database queries and connection |
| `test/` | Password helper unit tests |
| `VolunMatch_Schema.sql` | MySQL table definitions and relationships |

The schema relates users, opportunities, shifts, applications, and attendance. Unique constraints prevent duplicate applications to the same shift and duplicate attendance records for the same application.

## Run locally

1. Install Node.js 22+ and MySQL 8.0.
2. Extract or clone the repository and run `npm ci` in its root.
3. Create a **new, empty** MySQL database named `volunmatch`, and import `VolunMatch_Schema.sql` using MySQL Workbench or the MySQL command-line client. The SQL dump includes DROP TABLE statements, so never import it into a database containing important data.
4. Copy `.env.example` to `.env`:

   ```powershell
   Copy-Item .env.example .env
   ```

   Set the local database credentials in that file. Generate a random session secret:

   ```sh
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
   ```

   Paste the generated value into `SESSION_SECRET`. Never commit your real .env file.

5. Start the application:

   ```sh
   npm start
   ```

6. Open http://localhost:1337.

### Demo accounts and email

The database dump does not contain user records. Register a volunteer account in the application. To demonstrate the organizer workflow on your own local development database, register a separate test account and promote it before logging in:

```sql
UPDATE users SET role = 'Organizer' WHERE email = 'organizer@example.com';
```

Replace that example address with the local test account you registered. To enable email, set your test Gmail address and app password in `EMAIL_USER` and `EMAIL_PASS`. Leave both blank for a local demo without email. Use test addresses only.

## Portfolio preparation

For this repository copy, local credentials and session secret were replaced by environment variables, optional email configuration was made explicit, and password storage was upgraded from plaintext to salted scrypt hashes. Old plaintext demo accounts are not compatible; use a fresh database and register new accounts.

Run `npm test` to test the password helper. JavaScript syntax and the three password tests were checked; the full web application, database and SMTP workflows were not integration-tested during portfolio preparation. This is an academic project, not a production deployment.
