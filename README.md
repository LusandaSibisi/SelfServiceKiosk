# Self-Service Kiosk

Starter solution for the Singular Academy Software Developer Learnership project.

It gives every learner the same clean starting point: the solution structure, the build and Git configuration, and **one fully worked example** — login for a `User` and for a `SuperUser`. Everything else in the project brief is yours to build, following the same pattern.

- New here? Read [CONTRIBUTING.md](CONTRIBUTING.md) for how to branch, commit and open pull requests.
- Setting up the GitHub repository? Read [docs/GITHUB_SETUP.md](docs/GITHUB_SETUP.md).
- Want to understand the code? Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Solution layout

```
self-service-kiosk/
├── .github/
│   ├── workflows/ci.yml              Builds and tests every pull request
│   ├── pull_request_template.md
│   └── CODEOWNERS
├── docs/
│   ├── ARCHITECTURE.md               How a request moves through the layers
│   └── GITHUB_SETUP.md               Branch rules and learner branches
├── scripts/                          Automation scripts for branch creation
├── src/
│   └── SelfServiceKiosk.Api/         Backend (Visual Studio)
│       ├── Constants/                Values shared across the API (claim names)
│       ├── Controllers/              HTTP endpoints. No business logic.
│       ├── Data/                     DbContext, seeder, EF configurations, migrations
│       ├── DTOs/                     Request and response shapes
│       ├── Enums/                    UserRole (User, SuperUser)
│       ├── Exceptions/               Business exceptions mapped to HTTP status codes
│       ├── Extensions/               Dependency-injection registrations
│       ├── Interfaces/               Contracts for services and repositories
│       ├── Mappers/                  Entity to DTO conversion
│       ├── Middleware/               Global exception handling
│       ├── Models/                   Database entities
│       ├── Repositories/             Database queries. No business logic.
│       ├── Services/                 Business rules. Unit tested.
│       ├── Settings/                 Strongly typed configuration
│       └── Program.cs
├── client/                           Frontend (Visual Studio Code)
│   ├── node_modules/
│   ├── public/
│   ├── src/
│   │   ├── api/                      Axios client and interceptors
│   │   ├── assets/                   Static assets (images, icons)
│   │   ├── components/               Reusable React components
│   │   │   └── ui/                   Generic UI elements (Error, Loading, Modals)
│   │   ├── hooks/                    Custom React hooks
│   │   ├── pages/                    Main application views (Admin, User, Checkout)
│   │   ├── routes/                   Protected routes and routing logic
│   │   ├── utils/                    Helper functions (e.g., formatCurrency)
│   │   ├── App.tsx                   Root routing component
│   │   ├── index.css                 Global styles and CSS variables
│   │   └── main.tsx                  React entry point
│   ├── .env                          Environment variables (API Base URL)
│   ├── package.json                  Frontend dependencies
│   ├── tsconfig.json                 TypeScript configuration
│   └── vite.config.ts                Vite build configuration
├── tests/
│   └── SelfServiceKiosk.Api.Tests/   xUnit + Moq
├── Directory.Build.props             Settings shared by every project
├── Directory.Packages.props          Every NuGet version, in one place
└── SelfServiceKiosk.sln
```

The React front end is not included. Create it in a `client/` folder at the root when you reach it.

## Prerequisites

| Tool | Version | Check |
| --- | --- | --- |
| .NET SDK | 8.0 or later | `dotnet --version` |
| SQL Server | LocalDB or Express | `sqllocaldb info` |
| EF Core tools | 8.x | `dotnet ef --version` |
| Git | any recent | `git --version` |

Install the EF Core tools once per machine:

```
dotnet tool install --global dotnet-ef --version "8.*"
```

## Getting started

Run every command from the repository root unless it says otherwise.

### 1. Set your local secrets

No connection string, key or password is stored in Git (NFR-06). Each developer keeps them in .NET User Secrets, which live outside the repository.

```
cd src/SelfServiceKiosk.Api

dotnet user-secrets set "ConnectionStrings:KioskDb" "Server=(localdb)\MSSQLLocalDB;Database=SelfServiceKiosk;Trusted_Connection=True;TrustServerCertificate=True"
dotnet user-secrets set "Jwt:Key" "<paste a random key of at least 32 characters>"
dotnet user-secrets set "Seed:UserPassword" "<choose a password for the test User>"
dotnet user-secrets set "Seed:SuperUserPassword" "<choose a password for the test SuperUser>"

cd ../..
```

To generate a random key:

```
# PowerShell
$bytes = New-Object byte[] 48; [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes); [Convert]::ToBase64String($bytes)

# Git Bash, macOS or Linux
openssl rand -base64 48
```


### 2. Trust the development HTTPS certificate

```
dotnet dev-certs https --trust
```

### 3. Build and test

```
dotnet restore
dotnet build
dotnet test
```

### 4. Run the API

```
dotnet run --project src/SelfServiceKiosk.Api
```

On start-up in Development the API applies any pending migrations and creates the two test accounts. Swagger opens at <https://localhost:7243/swagger>.

> If the API stops with "No EF Core migrations were found", the first migration has not been committed yet. See step 2 of [docs/GITHUB_SETUP.md](docs/GITHUB_SETUP.md).

## Test accounts

The seeder creates one account per role. All details are fake (NFR-08).

| Role | Email | Password |
| --- | --- | --- |
| User | `user@kiosk.test` | the value you set for `Seed:UserPassword` |
| SuperUser | `superuser@kiosk.test` | the value you set for `Seed:SuperUserPassword` |

The database is automatically seeded with fake data for testing:
- 10 fake users (password: `FakeTestPassw0rd!`)
- 5 random categories
- 20 random products
- 1 Administrator account (password set in User Secrets)


## The login API

| Method | Route | Who it is for |
| --- | --- | --- |
| POST | `/api/auth/login/user` | Accounts with the `User` role |
| POST | `/api/auth/login/superuser` | Accounts with the `SuperUser` role |

Request body (both endpoints):

```json
{
  "email": "user@kiosk.test",
  "password": "your-test-password"
}
```

Successful response (200):

```json
{
  "accessToken": "<YOUR_ACCESS_TOKEN_HERE>",
  "expiresAtUtc": "2026-10-05T09:30:00Z",
  "user": {
    "id": 1,
    "firstName": "Test",
    "surname": "User",
    "email": "user@kiosk.test",
    "role": "User"
  }
}
```

Error responses all use the same problem-details shape (NFR-11):

| Status | When |
| --- | --- |
| 400 | The body failed validation (missing or malformed email, missing password) |
| 401 | Unknown email, wrong password, or the account does not hold the role for that endpoint |
| 403 | The password is correct but the account is deactivated (BR-09) |
| 500 | Anything unexpected. The detail is logged; the client sees a friendly message only |

To call a protected endpoint in Swagger, log in, copy the `accessToken`, click **Authorize** and paste it.

## Protecting your own endpoints

Every endpoint already requires a valid token unless it is marked `[AllowAnonymous]`. To restrict one to a role, use the enum's name:

```csharp
[Authorize(Roles = nameof(UserRole.SuperUser))]
[HttpPost]
public async Task<ActionResult<ProductDto>> Create(CreateProductDto request, CancellationToken cancellationToken)
```

To read who is calling:

```csharp
var userId = int.Parse(User.FindFirstValue(KioskClaimTypes.UserId)!, CultureInfo.InvariantCulture);
```

## Tests

```
dotnet test
dotnet test --collect:"XPlat Code Coverage"
```

The coverage file is written under `tests/SelfServiceKiosk.Api.Tests/TestResults/`.

## Database migrations

```
dotnet ef migrations add <Name> --project src/SelfServiceKiosk.Api --output-dir Data/Migrations
dotnet ef database update --project src/SelfServiceKiosk.Api
```

## Frontend Setup (Visual Studio Code)
1. Open the client/ folder in Visual Studio Code.
2. Open the integrated terminal (Ctrl + `).
3. Install dependencies and start the React development server:

```
npm install
npm run dev
```

4. Click the local link (usually http://localhost:5173) to view the application.


## Design notes

- Roles are an enum (UserRole.User, UserRole.SuperUser), stored as text on the Users table. The project brief calls the second role "Administrator"; SuperUser is the same role under this starter's name.
- Password Hashing: We chose ASP.NET Core Identity's built-in hasher over BCrypt because it is native to .NET and allows us to keep our custom User entity and UserRole enum without adopting Identity's rigid database schema.
- The token carries only an Id and a role, never personal information.
- Target framework is set once, in Directory.Build.props. It is net8.0, the minimum the brief allows. Microsoft's support for .NET 8 ends in November 2026; moving up means changing that one line and the package versions in Directory.Packages.props.
- Error Handling: A custom ExceptionHandlingMiddleware maps business exceptions to RFC 7807 Problem Details. It prevents internal stack traces and secrets from leaking in production responses.
- Data Validation: Request DTOs use data annotations to validate input before processing. Response DTOs prevent exposing sensitive fields (like password hashes).


## Image Storage
We chose Local Storage (`wwwroot/images`) for Sprint 2. 
Why? Local storage is free, requires zero configuration and is perfectly suited for local development and testing. Images are saved directly to the server's hard drive, and the database only stores the relative URL. To prevent path traversal attacks, uploaded files are renamed to a random GUID before saving. In the future, this can easily be swapped out for Azure Blob Storage or AWS S3 by changing the `IProductService.UploadImageAsync` method.


## Core Features & Business Logic
## 1. Authentication and Authorisation
- **Roles**: The system uses an enum (UserRole.User and UserRole.SuperUser), stored as text on the Users table. The project brief calls the second role "Administrator"; SuperUser is the same role under this starter's name.
- **JWT Authentication**: Separate login endpoints exist for users and superusers. The generated JWT carries only the User ID and Role—never personal information.
- **Password Security**: We chose ASP.NET Core Identity's built-in hasher over BCrypt because it is native to .NET and allows us to keep our custom User entity without adopting Identity's rigid database schema.
- **Role-Based Access**: Administrative operations are strictly protected using [Authorize(Roles = nameof(UserRole.SuperUser))].


## 2. Registration and Profile Management
- **Validation**: Registration enforces rules for names, email addresses, South African mobile numbers, and password complexity.
- **Security**: Public registration cannot assign the SuperUser role. Password hashes are excluded from user-facing API responses. Users can securely retrieve and update their profile details.

## 3. User Administration
- Admins can view a paginated, searchable list of all users.
- Accounts can be soft-deactivated or reactivated (records are never permanently deleted).
- Safety Rule: A SuperUser is prevented from deactivating their own account via the API. Admins can create new Administrator accounts.

## 4. Category and Product Management
- **Soft Deletion**: Categories and products are deactivated rather than deleted, preserving historical data.
- **Data Integrity**: Duplicate category names are rejected. Field-length constraints are enforced via EF Core.
- **Administrator Screens**: The React frontend provides complete UI screens for Admins to manage categories, view product listings, and handle stock.

## 5. Stock Purchase and Management
- Admins can record new stock purchases via the frontend UI, which automatically increases product inventory.
- Audit Trail: Stock corrections are designed as separate immutable records rather than overwriting original purchases, including a reason for full traceability.
- Low Stock: A dedicated dashboard screen highlights products requiring replenishment (5 or fewer units), including out-of-stock items.

## 6. Wallet Design Decisions
- Users can view their live balance, a paginated transaction history, and top-up their wallets.
- Security: The UserId is extracted strictly from the JWT token, meaning users can only view and modify their own wallet.

## 7. Checkout and Order Fulfilment
- **Fulfilment Options**: Users choose between Collection (Free) and Delivery (Requires address, adds a fixed R30.00 fee).
- **Preview**: A /preview endpoint calculates totals and validates stock/balance before the user commits.
- **Atomic Processing**: During checkout, product prices are re-validated from the database. If the wallet balance is insufficient or stock is low, the order is rejected.

## 8. Transactional Order Processing and Secure Logging
- **Database Transactions**: The system uses a SQL Server Serializable transaction to guarantee that wallet balances, stock quantities, order records, and cart clearing commit or roll back together.
- **Structured Logging**: The CheckoutService uses ILogger to record operational data (Order ID, User ID, Total, Outcome). Logs strictly exclude PII (names, emails, addresses, passwords).
- **Exception Handling**: A custom ExceptionHandlingMiddleware avoids logging raw stack traces and formats all errors to standard RFC 7807 Problem Details.

## Database Design and Data Integrity
- **SQL Server & EF Core**: Persistence is handled by EF Core with strict entity configurations.
- **Data Constraints**: Decimal precision is enforced for monetary values. Max lengths, indexes, and required fields are configured to maintain DB integrity.
- **Migrations**: Schema changes are tracked and applied using EF Core migrations.
- **Seeding**: Idempotent development seed data is provided for test users, categories, and products.


