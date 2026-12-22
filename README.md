# Kite.Inc

Kite.Inc is a full-stack social network for an inclusive kitesurfing community. It combines a React single-page application with an Express API, PostgreSQL persistence, Socket.IO chat, password-reset email delivery, and S3-backed profile image uploads.

A high priority of this Single Page Application is conditional rendering, security concerns such as password hashing, protection against SQL injection, CSRF and XSS attacks, password reset by email, and differentiated error handling in the registration, login, and reset-password flows.

<img src="/public/socialnetwork.gif" alt="gif to display how social network works">

## What the application does

The app supports the full user flow from anonymous visitor to logged-in community member:

- Register with first name, last name, email address, password, and password confirmation
- Log in and keep an authenticated session with cookie-based sessions and CSRF protection
- View and edit a personal profile, including biography text and a profile image
- Search for people by first or last name
- Browse the latest registered users
- Open other users' profiles
- Send, accept, cancel, and remove friend requests
- View friends and pending friendship requests
- See friends-of-friends on another user's profile
- Join the realtime public chat and receive the latest chat history over websockets
- Reset a password by email with a time-limited verification code
- Log out and return to the welcome flow

## Tech stack

### Frontend

- React 18
- React Router 5
- Redux with redux-promise
- Axios
- Webpack 5
- Babel 7

### Backend

- Node.js 22
- Express 4
- Socket.IO 4
- PostgreSQL via `spiced-pg`
- Cookie-based sessions with `cookie-session`
- CSRF protection with `csurf`
- File uploads with `multer`

### AWS integrations

- Amazon S3 for uploaded profile images
- Amazon SES for password-reset emails and new-registration notifications
- AWS SDK for JavaScript v3 (`@aws-sdk/client-s3` and `@aws-sdk/client-ses`)

## Recent modernization changes

This repository has been refreshed to run on a current Node toolchain:

- The project targets **Node.js 22**, matching the Uberspace runtime
- Updated the npm dependency set and lockfile
- Migrated the frontend bootstrap to **React 18** with `createRoot`
- Added an explicit `socket.io-client` dependency
- Updated `http-proxy-middleware` usage to the current API
- Removed legacy `@babel/polyfill` usage from the build and test setup
- Updated Jest setup to run with `jest-environment-jsdom`
- Migrated the AWS integration from the deprecated `aws-sdk` v2 package to **AWS SDK v3**
- Fixed older test fixtures and imports so the repository works again on the modern stack
- Kept the existing app architecture and routes intact while making it build and run on the newer platform

## Requirements

- Node.js **22.x** (see `.nvmrc`)
- npm bundled with Node.js 22 (10.x)
- PostgreSQL
- An AWS account and configured credentials if you want profile uploads and password reset emails to work end-to-end

## Environment and local configuration

The app reads secrets from environment variables in production. For local development it also supports a root-level `secrets.js` file that exports the same values.

### Required environment variables

| Variable                         | Purpose                                                                                                                                          |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `DATABASE_URL`                   | PostgreSQL connection string. If omitted, the app falls back to `postgres:postgres:postgres@localhost:5432/socialnetwork` as defined in `db.js`. |
| `AWS_KEY`                        | AWS access key for S3 and SES                                                                                                                    |
| `AWS_SECRET`                     | AWS secret access key for S3 and SES                                                                                                             |
| `REGISTRATION_NOTIFICATION_EMAIL` | Optional override for the new-registration notification inbox. Defaults to `info@andreashechler.com`.                                            |
| `PORT`                           | Optional Express port. Defaults to `8083`                                                                                                        |
| `NODE_ENV`                       | Optional runtime mode. Development defaults to proxying `bundle.js`; production serves the generated bundle directly                             |

### Optional local `secrets.js`

Create `secrets.js` in the repository root if you prefer local file-based secrets during development:

```js
module.exports = {
  AWS_KEY: "your-access-key",
  AWS_SECRET: "your-secret-key",
  REGISTRATION_NOTIFICATION_EMAIL: "you@example.com",
};
```

You can create these credentials as an IAM access key pair in AWS. In practice, they come from either:

- your shell environment
- a deployment platform's configured environment variables
- a local, untracked `secrets.js` file

The app uses the same key pair for both S3 and SES. New-registration alerts go to `info@andreashechler.com` by default; set `REGISTRATION_NOTIFICATION_EMAIL` to override that inbox. The SES sender must be authorized to send to the recipient (and the recipient must be verified if your SES account is still in its sandbox).

## Database setup

Create a PostgreSQL database named `socialnetwork`, or provide a `DATABASE_URL` for a different database.

Then apply the schema files in this order:

1. `sql\users.sql`
2. `sql\chat.sql`

Example on Windows with `psql` available:

```powershell
psql -d socialnetwork -f sql\users.sql
psql -d socialnetwork -f sql\chat.sql
```

`sql\users.sql` creates:

- `users`
- `reset_codes`
- `friendships`

It also seeds example user data.

`sql\chat.sql` creates:

- `chat`

## Installation

Install dependencies from the repository root:

```powershell
npm install
```

## Running the project

### 1. Build the client bundle

```powershell
npm run build
```

This writes `bundle.js` in the project root for production-style serving.

### 2. Start the server (recommended local setup)

Start the server in production mode on port `8083`:

```bash
npm run build
NODE_ENV=production PORT=8083 npm start
```

Open the welcome page at:

- <http://localhost:8083/welcome>

In PowerShell, set the environment variables before starting the server:

```powershell
$env:NODE_ENV="production"
$env:PORT="8083"
npm start
```

### Development behavior

The welcome page is rendered by the client bundle. When `NODE_ENV` is not set to `production`, the server proxies `/bundle.js` to `http://localhost:8081`. If nothing is listening there, the bundle request fails and the page can appear blank.

For development mode, run the bundle server and app in separate terminals:

```bash
node bundle-server.js
```

```bash
PORT=8083 npm start
```

That `PORT=8083` syntax is for Bash/WSL. In PowerShell, use `$env:PORT="8083"` before `npm start` instead. The production-mode command above is also shown in both shell formats.

For the simplest setup, use the production-mode command above instead; it serves the built `bundle.js` directly and does not need the separate bundle server.

## Running locally step by step

These are the most reliable local steps on Windows.

### 1. Install the prerequisites

Make sure you have:

1. Node.js 22.x
2. npm bundled with Node.js 22
3. PostgreSQL installed and running
4. Optional: `psql` on your PATH for easier database setup

### 2. Clone the repository

```powershell
git clone https://github.com/andy-9/socialnetwork.git
cd socialnetwork
```

### 3. Install npm dependencies

```powershell
npm install
```

### 4. Create the PostgreSQL database

If you use the local default from `db.js`, create a database named `socialnetwork`.

Example:

```powershell
psql -U postgres -c "CREATE DATABASE socialnetwork;"
```

If your PostgreSQL setup uses a different user, password, host, or port, set `DATABASE_URL` instead of relying on the fallback connection string.

### 5. Load the schema

Run:

```powershell
psql -d socialnetwork -f sql\users.sql
psql -d socialnetwork -f sql\chat.sql
```

This creates the tables and inserts seed users.

### 6. Configure AWS only if you need uploads and email

If you want profile uploads, password reset emails, and registration notifications to work, create `secrets.js` in the repo root:

```js
module.exports = {
  AWS_KEY: "your-access-key",
  AWS_SECRET: "your-secret-key",
  REGISTRATION_NOTIFICATION_EMAIL: "you@example.com",
};
```

If you do not configure AWS, the app can still start, but image uploads and emails will not work correctly end-to-end. You can override the default notification recipient with the `REGISTRATION_NOTIFICATION_EMAIL` environment variable or in `secrets.js`.

### 7. Build the frontend bundle

```powershell
npm run build
```

### 8. Start the backend in production mode for the simplest local run

```powershell
$env:NODE_ENV="production"
$env:PORT="8083"
npm start
```

Then open the welcome page:

```text
http://localhost:8083/welcome
```

### 9. Optional: run with a separate development bundle server

The server code treats non-production mode differently and proxies `/bundle.js` to `http://localhost:8081`. If that bundle server is not running, the welcome page can appear blank because the client bundle does not load.

To use this mode, run the bundle server in one terminal:

```powershell
node bundle-server.js
```

Then run the app in another terminal:

```powershell
$env:PORT="8083"
npm start
```

### 10. Run tests

```powershell
npm test
```

## Testing

Run the Jest test suite with:

```powershell
npm test
```

## GitHub Actions

GitHub Actions runs on pushes and pull requests to `main`. The CI job uses Node.js 22 to install from the lockfile, check JavaScript syntax, build the client bundle, run Jest, and audit production dependencies. CodeQL, dependency review, and weekly Dependabot updates are also configured.

## Uberspace deployment setup

The workflow expects the Uberspace account `andy` on `leo.uberspace.de` by default, with the application at `/home/andy/code/socialnetwork`, service name `socialnetwork`, and app port `8083`. Change these under **Settings → Secrets and variables → Actions → Variables** if your account, server, or chosen port differs:

| Variable             | Default                         |
| -------------------- | ------------------------------- |
| `UBERSPACE_HOST`     | `leo.uberspace.de`              |
| `UBERSPACE_USER`     | `andy`                          |
| `UBERSPACE_PORT`     | `22` (SSH port)                 |
| `UBERSPACE_PATH`     | `/home/andy/code/socialnetwork` |
| `UBERSPACE_SERVICE`  | `socialnetwork`                 |
| `UBERSPACE_APP_PORT` | `8083`                          |

Before enabling deployments, prepare Uberspace once:

1. Select Node 22: `uberspace tools version use node 22`.
2. Ensure PostgreSQL is running and create a database for this app. Apply `sql/users.sql` and then `sql/chat.sql` to the **new/empty** database. Both scripts drop and recreate their tables, so do not rerun them on a database with data you want to keep.
3. Create `/home/andy/code/socialnetwork`, then place an initial copy of the app there (for example, `git clone https://github.com/andy-9/socialnetwork.git /home/andy/code/socialnetwork` followed by `cd ~/code/socialnetwork && npm ci --omit=dev`). This initial copy is needed before the Supervisor service can start; subsequent updates are handled by GitHub Actions.
4. Create `~/etc/services.d/socialnetwork.ini` for the Supervisor service. For example (replace the database URL with the actual credentials and connection details):

   ```ini
   [program:socialnetwork]
   directory=/home/andy/code/socialnetwork
   command=npm start
   autostart=true
   autorestart=true
   environment=NODE_ENV="production",PORT="8083",DATABASE_URL="postgres://DB_USER:DB_PASSWORD@localhost:5432/socialnetwork"
   ```

   Add `AWS_KEY` and `AWS_SECRET` to the `environment` line if uploads, password-reset emails, and registration notifications should work. Set `REGISTRATION_NOTIFICATION_EMAIL` there only if you want to override the default notification inbox. Keep credentials on the server; do not commit them, and protect the service file with `chmod 600 ~/etc/services.d/socialnetwork.ini`. Activate the service with `supervisorctl reread` and `supervisorctl update`, and verify it is running with `supervisorctl status socialnetwork`.

5. Configure the web backend to forward your chosen domain/path to port `8083`, for example `uberspace web backend set / --http --port 8083` for the default domain root. The app uses Socket.IO, which Uberspace web backends support.
6. Add a dedicated SSH public key to the Uberspace account's `authorized_keys`. Store the matching private key as the GitHub repository Actions secret `UBERSPACE_SSH_KEY`. For example:

   ```sh
   ssh-keygen -t ed25519 -C "github-actions-socialnetwork" -f ~/.ssh/uberspace_socialnetwork -N ""
   ssh-copy-id -i ~/.ssh/uberspace_socialnetwork.pub andy@leo.uberspace.de
   gh secret set UBERSPACE_SSH_KEY --repo andy-9/socialnetwork < ~/.ssh/uberspace_socialnetwork
   ```

7. Each deployment syncs the built bundle, installs production dependencies, creates `uploads/`, restarts (or starts) the service, and checks that `/welcome` responds on the configured app port.

The deployment excludes `.env`, `secrets.js`, `secrets.json`, `uploads/`, and `node_modules/` from syncing so server credentials and uploaded files are not overwritten. The workflow loads the Node selection from the Uberspace shell profile for its non-interactive SSH command.

If you override `UBERSPACE_APP_PORT`, also change `PORT` in the Supervisor service environment to the same value.

## Project structure

| Path       | Responsibility                                                                   |
| ---------- | -------------------------------------------------------------------------------- |
| `index.js` | Express server, API routes, session setup, CSRF protection, and Socket.IO wiring |
| `src\`     | React application, Redux logic, and UI components                                |
| `db.js`    | PostgreSQL queries                                                               |
| `s3.js`    | S3 upload middleware                                                             |
| `ses.js`   | SES email sender                                                                 |
| `sql\`     | Database schema and seed SQL                                                     |
| `public\`  | Static assets                                                                    |
| `build.js` | Webpack build and middleware configuration                                       |

## Notes

- Profile uploads write temporarily to `uploads\` before being sent to S3
- Password reset and registration notifications depend on a verified SES sender and valid AWS credentials
- Uploaded images are stored in the private S3 bucket configured in `s3.js` and served to logged-in users via the app's `/media/:key` proxy route
- S3 and SES are configured for `eu-central-1`.
