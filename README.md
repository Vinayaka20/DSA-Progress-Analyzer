# DSA Progress Analyzer

## Project Overview

DSA Progress Analyzer is a Spring Boot web application for recording and reviewing solved data-structures-and-algorithms problems. Its current workflow can connect a GitHub account, inspect a selected repository containing LeetCode solution folders, and save supported problem metadata and progress records to MySQL.

The browser UI is rendered with Thymeleaf and uses JavaScript `fetch` calls to read and update backend data. Dashboard, Problems, Analytics, Progress, and Settings are the five templates currently present.

## Problem Statement

Solved-problem records and progress indicators can be difficult to review over time. This application brings a user's supported LeetCode solution folders, problem metadata, difficulty and topic counts, goals, and progress snapshots into one web interface. GitHub synchronization depends on the repository following the folder naming convention described below.

## Key Features

- **Dashboard:** Displays total, Easy, Medium, and Hard counts, plus difficulty and topic charts.
- **Solved Problems:** Lists database-backed solved problems with search, difficulty/topic/platform filters, sorting, and pagination.
- **Analytics:** Shows difficulty summaries, a topic histogram, and dated progress-history snapshots.
- **Progress:** Displays weekly and 30-day goals, an overall target, progress history, and current/longest streaks.
- **Settings:** Provides GitHub connection and repository selection, sync controls, backend-backed goal/profile settings, and local browser profile preferences.
- **Theme:** Supports light and dark modes. The selected theme is stored in browser `localStorage`; charts update their colors when the theme changes.
- **GitHub sync:** Reads supported solution directories from a selected repository, looks up LeetCode metadata, and stores problems, topics, per-user solved records, and progress history.

**AI status:** There is no AI model/provider integration in the project. The `/users/{userId}/ai-data` endpoint formats existing counts as plain text; it does not generate AI analysis or recommendations. No AI Coach UI is included in the current templates.

## Technology Stack

| Area | Technologies found in the project |
|---|---|
| Backend | Java 21, Spring Boot 4.1.1, Spring MVC, Spring Data JPA |
| Persistence | MySQL, Hibernate/JPA |
| Server-rendered UI | Thymeleaf |
| Browser UI | HTML, CSS, JavaScript |
| Charts | Chart.js, loaded from a CDN |
| External services | GitHub OAuth/API and a LeetCode problem-details API |
| Build | Maven Wrapper (Maven 3.9.16 distribution configured) |

There is no separate frontend package/build manifest in the project; the static assets are served by Spring Boot.

## Project Architecture

```mermaid
flowchart LR
    Browser[Browser]
    Templates[Thymeleaf templates]
    Assets[Static CSS and JavaScript]
    Controllers[Spring MVC controllers]
    Services[Application services]
    Repositories[Spring Data JPA repositories]
    Database[(MySQL)]
    GitHub[GitHub OAuth and REST API]
    LeetCode[LeetCode problem-details API]

    Browser --> Templates
    Browser --> Assets
    Assets -->|same-origin HTTP requests| Controllers
    Templates --> Browser
    Controllers --> Services
    Services --> Repositories
    Repositories --> Database
    Services --> GitHub
    Services --> LeetCode
```

Spring MVC returns Thymeleaf pages for page routes and JSON/text responses for the REST endpoints. Browser scripts call the backend using relative URLs. Services contain the business logic and use JPA repositories for persistence. GitHub and LeetCode requests are made server-side.

## Project Folder Structure

```text
.
├── README.md
└── backend/
    ├── pom.xml
    ├── mvnw
    ├── mvnw.cmd
    ├── .mvn/wrapper/maven-wrapper.properties
    └── src/
        ├── main/
        │   ├── java/com/vinayaka/dsa/
        │   │   ├── AIAnalysisResponse.java
        │   │   ├── DSAProblemResponse.java
        │   │   ├── DSAProgressResponse.java
        │   │   ├── DashboardResponse.java
        │   │   ├── DifficultyProgressResponse.java
        │   │   ├── DsaProgressAnalyzerApplication.java
        │   │   ├── GitHubContentResponse.java
        │   │   ├── GitHubRepositoryResponse.java
        │   │   ├── LeetCodeProblemResponse.java
        │   │   ├── ProgressResponse.java
        │   │   ├── SettingsRequest.java
        │   │   ├── SettingsResponse.java
        │   │   ├── SolvedProblemResponse.java
        │   │   ├── TopicProgressResponse.java
        │   │   ├── UpdateUserGoalsRequest.java
        │   │   ├── UserGoalsResponse.java
        │   │   ├── controller/
        │   │   ├── entity/
        │   │   ├── repository/
        │   │   └── service/
        │   └── resources/
        │       ├── application.properties.example
        │       ├── templates/
        │       │   ├── analytics.html
        │       │   ├── dashboard.html
        │       │   ├── problems.html
        │       │   ├── progress.html
        │       │   └── settings.html
        │       └── static/
        │           ├── css/
        │           └── js/
        └── test/java/com/vinayaka/dsa/
            └── DsaProgressAnalyzerApplicationTests.java
```

The Java package is `com.vinayaka.dsa`. Its subpackages contain:

- **Controllers:** `GitHubAccountController`, `GitHubAuthController`, `PageController`, `ProblemController`, `UserController`, `UserGoalsController`, and `UserProblemController`.
- **Entities:** `GitHubAccount`, `Problem`, `ProgressHistory`, `Topic`, `User`, `UserGoals`, and `UserProblem`.
- **Repositories:** `GitHubAccountRepository`, `ProblemRepository`, `ProgressHistoryRepository`, `TopicRepository`, `UserGoalsRepository`, `UserProblemRepository`, and `UserRepository`.
- **Services:** `GitHubAccountService`, `ProblemService`, `UserGoalsService`, `UserProblemService`, and `UserService`.
- **Static CSS:** `analytics.css`, `custom-cursor.css`, `dashboard.css`, `problems.css`, `progress.css`, `settings.css`, `style.css`, and `theme.css`.
- **Static JavaScript:** `analytics.js`, `config.js`, `custom-cursor.js`, `dashboard.js`, `problems.js`, `progress.js`, `settings.js`, and `theme.js`.

`backend/src/main/resources/application.properties` is local configuration and is ignored by `backend/.gitignore`; use `backend/src/main/resources/application.properties.example` as the setup reference.

## Application Workflow

```mermaid
flowchart TD
    A[Open a page route] --> B[Spring returns a Thymeleaf template]
    B --> C[Page JavaScript requests data for user ID 2]
    C --> D[Controller delegates to a service]
    D --> E[Service reads/writes MySQL through JPA]
    E --> F[Page renders stats, tables, charts, goals, and history]
    B --> G[Settings: start GitHub OAuth]
    G --> H[GitHub callback stores account details and access token]
    H --> I[Select a repository owned by the connected account]
    I --> J[POST /users/2/sync]
    J --> K[Read supported root folders and fetch problem metadata]
    K --> L[Save solved problems, topics, dates, and a progress snapshot]
    L --> F
```

The frontend scripts currently use the fixed user ID `2` (`APP_USER_ID` in `config.js`, or a local constant in page scripts). There is no authentication-based user selection in the current implementation.

## Database Design

JPA entities are mapped to MySQL tables. Hibernate is configured with `ddl-auto=update`; there are no database migration files or seed-data initializer in the project.

| Entity/table | Purpose and relationships |
|---|---|
| `users` | User name, unique email, password field, and a many-to-many association with solved `problems` through `user_solved_problems`. |
| `problems` | Problem number, title, platform, difficulty, URL, optional legacy single-topic field, and topic associations. |
| `user_solved_problems` | Join table for the many-to-many `User`–`Problem` association used by database-backed dashboard counts. |
| `topics` | Unique topic names. |
| `problem_topics` | Join table for the many-to-many `Problem`–`Topic` association. |
| `user_problems` | Per-user solved record linking a user and problem, with a solved date and optional GitHub solution path. |
| `github_accounts` | GitHub username/email, selected repository, access token, last-sync time, and owning user. The entity maps the user association as `ManyToOne`. |
| `user_goals` | Weekly, 30-day, and overall goals, cycle start values, and previous-cycle results. The user association is `OneToOne`. |
| `progress_history` | Dated total-solved snapshots. It stores `userId` as a scalar field rather than a JPA relationship. |

```mermaid
erDiagram
    USERS ||--o{ GITHUB_ACCOUNTS : owns
    USERS ||--o{ USER_PROBLEMS : records
    PROBLEMS ||--o{ USER_PROBLEMS : tracks
    USERS }o--o{ PROBLEMS : user_solved_problems
    PROBLEMS }o--o{ TOPICS : problem_topics
    USERS ||--o| USER_GOALS : has
```

`progress_history.userId` refers to a user ID in application logic, but the entity does not declare a JPA association for it. GitHub sync updates both the `user_solved_problems` association and `user_problems` records.

## API Endpoints

All REST routes are defined at the application root; there is no `/api` prefix. Page routes are listed separately. The endpoints below reflect controller mappings in the source.

### Page routes

| Method | Path | Description |
|---|---|---|
| GET | `/dashboard` | Renders the dashboard template. |
| GET | `/problems-page` | Renders the solved-problems template. |
| GET | `/analytics` | Renders the analytics template. |
| GET | `/progress` | Renders the progress template. |
| GET | `/settings` | Renders the settings template. |
| GET | `/github` | Maps to a `github` Thymeleaf view, but no matching `github.html` template is present in the current resources. |

### Users, settings, and goals

| Method | Path | Description |
|---|---|---|
| POST | `/users` | Creates a user from the request body. |
| GET | `/users` | Lists users. |
| GET | `/users/{id}` | Returns a user by ID. |
| PUT | `/users/{id}` | Updates a user's name, email, and password field. |
| DELETE | `/users/{id}` | Deletes a user by ID. |
| GET | `/users/{userId}/settings` | Returns profile, GitHub, and goal settings. |
| PUT | `/users/{userId}/settings` | Updates backend-backed profile, goal, and selected-repository settings. |
| GET | `/users/{userId}/goals` | Returns goal values, current-cycle baselines, and previous-cycle results. |
| PUT | `/users/{userId}/goals` | Updates weekly, monthly, and overall goal values. |

### Problems and progress

| Method | Path | Description |
|---|---|---|
| POST | `/problems` | Creates a problem. |
| GET | `/problems` | Lists problems. |
| GET | `/problems/{id}` | Returns a problem by ID. |
| PUT | `/problems/{id}` | Updates a problem. |
| DELETE | `/problems/{id}` | Deletes a problem. |
| POST | `/user-problems` | Creates a per-user solved-problem record. |
| GET | `/user-problems` | Lists per-user solved-problem records. |
| GET | `/users/{userId}/problems` | Lists a user's `UserProblem` records. |
| GET | `/users/{userId}/progress` | Returns total/Easy/Medium/Hard counts from `UserProblem` records. |
| GET | `/users/{userId}/topic-progress` | Returns topic counts from `UserProblem` records. |
| GET | `/users/{userId}/solved-problems` | Returns problem entities associated with a user. |
| GET | `/users/{userId}/solved-problems-db` | Returns saved solved-problem details for the Problems page. |
| GET | `/users/{userId}/streak` | Returns current and longest streaks based on distinct solved dates. |
| GET | `/users/{userId}/dashboard` | Returns database-backed total and difficulty counts. |
| GET | `/users/{userId}/difficulty-progress-db` | Returns database-backed difficulty counts. |
| GET | `/users/{userId}/topic-progress-db` | Returns database-backed topic counts. |
| GET | `/users/{userId}/progress-db` | Returns the database-backed total solved count. |
| GET | `/users/{userId}/progress-history` | Returns dated progress snapshots, ordered by date. |
| GET | `/users/{userId}/ai-data` | Formats current database counts into plain text; it does not call an AI service. |

### GitHub and integration

| Method | Path | Description |
|---|---|---|
| GET | `/github/login?userId={userId}` | Redirects to GitHub OAuth authorization. |
| GET | `/github/callback?code={code}&state={state}` | Exchanges the authorization code, fetches GitHub account details, and stores the connection. |
| GET | `/github/repositories?userId={userId}` | Lists repositories owned by the connected GitHub account. |
| POST | `/github-accounts` | Creates a GitHub account record. |
| GET | `/users/{userId}/github-accounts` | Lists saved GitHub account records for a user. |
| GET | `/users/{userId}/github-connected` | Reports whether a GitHub account is connected. |
| DELETE | `/github-accounts/{id}` | Removes a GitHub account connection. |
| PUT | `/github-accounts/{id}/repository?repositoryName={name}` | Selects a repository after checking that it belongs to the account. |
| GET | `/users/{userId}/github-repositories` | Lists repositories for the connected account. |
| GET | `/users/{userId}/selected-repository/contents` | Returns the selected repository's root contents. |
| GET | `/users/{userId}/dsa-progress` | Counts matching problem directories in the selected repository root. |
| GET | `/users/{userId}/solved-github-problems` | Reads supported solution folders and returns identified problems. |
| GET | `/users/{userId}/topic-progress-github` | Calculates topic counts from GitHub-discovered problems. |
| GET | `/users/{userId}/difficulty-progress-github` | Calculates difficulty counts from GitHub-discovered problem metadata. |
| GET | `/leetcode/problem/{problemNumber}` | Looks up LeetCode problem metadata through the configured external service. |
| POST | `/users/{userId}/sync` | Imports supported GitHub problems and saves a progress snapshot; returns a text status. |

The solved-problems and topic-progress GitHub endpoints reuse the service method that imports recognized problems, so those requests can also write problem records and update the last-sync time.

## GitHub Integration

GitHub integration is implemented using the OAuth web flow and GitHub REST API:

1. The Settings page opens `/github/login` in a popup. The authorization request asks for `read:user`, `user:email`, and `repo` scopes and passes the local user ID as the OAuth `state` value.
2. `/github/callback` exchanges the authorization code for an access token, fetches the GitHub username and primary verified email, then saves them with the token in `github_accounts`.
3. The connected account's repositories are fetched from GitHub. The repository selector filters to repositories whose owner matches the connected username.
4. Sync reads the selected repository's root contents and considers directories named like `0001-Two-Sum` (`four digits`, a hyphen, then a name). It uses the first four characters as the problem number.
5. Problem title, difficulty, URL, and topic tags are fetched from `https://leetcode-api-pied.vercel.app/problem/{number}`. For each matching folder, the service looks for a non-`README.md` file and queries GitHub for its latest commit date.
6. Recognized problems, topic associations, solved dates, and solution paths are saved to MySQL. A daily total-solved snapshot is created or updated after a successful sync.

The sync supports the folder naming/layout implemented in `GitHubAccountService`; arbitrary repository layouts are not interpreted. Problem metadata depends on the external LeetCode service. The access token is persisted in the database; its entity getter is excluded from JSON serialization, but the source does not encrypt the token at rest.

## Installation and Setup

### Prerequisites

- Java 21
- MySQL
- Git
- Network access to GitHub and the external LeetCode problem-details service if using synchronization

The Maven Wrapper downloads the configured Maven distribution when needed, so a separate Maven installation is not required.

### Configure MySQL and local properties

1. Create a MySQL database, for example:

   ```sql
   CREATE DATABASE dsa_progress_analyzer;
   ```

2. From the `backend` directory, create a local `application.properties` from the example. In PowerShell:

   ```powershell
   Copy-Item src\main\resources\application.properties.example src\main\resources\application.properties
   ```

   On macOS/Linux:

   ```sh
   cp src/main/resources/application.properties.example src/main/resources/application.properties
   ```

   If a local `application.properties` already exists, edit it carefully instead of overwriting it.

3. Set the JDBC URL's port and database name to match your MySQL installation. The example uses port `3306` and a placeholder database name. Set the database username/password and GitHub OAuth credentials through the environment variables referenced by the example:

   ```powershell
   $env:DB_USERNAME = "<your-mysql-username>"
   $env:DB_PASSWORD = "<your-mysql-password>"
   $env:GITHUB_CLIENT_ID = "<your-github-oauth-client-id>"
   $env:GITHUB_CLIENT_SECRET = "<your-github-oauth-client-secret>"
   ```

   Use your operating system's environment-variable syntax on macOS/Linux. Do not commit `application.properties` or real credentials.

4. Configure the GitHub OAuth application to return to this app's `/github/callback` route on the local server. The controller handles that route directly; the `github.redirect.uri` property in the local configuration is not read by the current Java code.

Hibernate is configured with `spring.jpa.hibernate.ddl-auto=update`, so it updates mapped tables after it can connect to the selected database. This is not a substitute for a production migration strategy.

### Initial user data

No sample-data initializer is present. The browser scripts currently request user ID `2`, and the goals/settings endpoints expect an existing `user_goals` record for that user. The user-creation endpoint does not create a goals record, and there is no separate initial-goal creation endpoint. Prepare matching user and goal data in your development database before expecting the data-backed pages to populate.

## Database Configuration

The tracked example uses environment placeholders for credentials and a JDBC URL similar to:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/dsa_progress_analyzer
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}
spring.jpa.hibernate.ddl-auto=update
```

The local ignored configuration found during analysis used a different MySQL port. Make sure the URL you run with matches the port and schema created on your machine.

For GitHub OAuth, the example expects:

```properties
github.client.id=${GITHUB_CLIENT_ID}
github.client.secret=${GITHUB_CLIENT_SECRET}
```

No actual credentials are required in this README. Store real values in local environment/configuration only.

## How to Run the Project

Run the following from the `backend` directory after MySQL and local properties are configured:

```powershell
.\mvnw.cmd spring-boot:run
```

On macOS/Linux:

```sh
./mvnw spring-boot:run
```

The application uses Spring Boot's default HTTP port unless changed in local configuration. Open:

```text
http://localhost:8080/dashboard
```

To package the application:

```powershell
.\mvnw.cmd clean package
```

## Screenshots

Screenshots are not present in the current project files. Add captures and replace these placeholders when available:

- **Dashboard:** _Screenshot not yet added._
- **Solved Problems:** _Screenshot not yet added._
- **Analytics:** _Screenshot not yet added._
- **Progress:** _Screenshot not yet added._
- **Settings:** _Screenshot not yet added._

## Future Enhancements

The following are suggestions, not implemented features:

- Add a real sign-in/session flow, secure password hashing, and user-specific frontend identity instead of the fixed user ID.
- Add initial user/goal provisioning and input validation for goal values.
- Protect secrets and stored GitHub access tokens with production-grade configuration and encryption.
- Introduce versioned database migrations and expand tests beyond the existing context-load test to cover service and API behavior.
- Harden GitHub synchronization for API pagination, rate limits, external-service failures, and additional repository layouts.
- Add AI-generated insights only after integrating an AI provider and defining the data/privacy behavior.

## Author

The application UI displays the name **Vinayaka**. No public author profile or contact link is specified in the repository.

## Implementation Notes

- The `User` entity includes a password field, but the project has no implemented login/authentication flow or password-hashing service. Do not treat the current user CRUD endpoints as production authentication.
- A `github` page route exists, but its `github.html` view is absent from the current template directory.
- The GitHub OAuth client secret and database credentials must be supplied locally; never publish them in this README or commit local configuration.
