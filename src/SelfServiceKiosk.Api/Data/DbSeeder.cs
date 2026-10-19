using Bogus;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using SelfServiceKiosk.Api.Enums;
using SelfServiceKiosk.Api.Models;
using SelfServiceKiosk.Api.Settings;

namespace SelfServiceKiosk.Api.Data;

/// <summary>
/// Applies pending migrations and seeds the database.
/// Runs at start-up in the Development environment only (see Program.cs).
/// All seeded personal data is fake (NFR-08) and the admin passwords come from User Secrets (NFR-06).
/// </summary>
public class DbSeeder
{
    public const string TestUserEmail = "user@kiosk.test";
    public const string TestSuperUserEmail = "superuser@kiosk.test";

    // --- How much fake data do we generate? ---
    private const int FakeUserCount = 10;
    private const int FakeCategoryCount = 5;
    private const int FakeProductCount = 20;

    // Password for ALL fake users. They are 100% fake accounts for testing only.
    private const string FakeUserPassword = "FakeTestPassw0rd!";

    private readonly KioskDbContext _context;
    private readonly IPasswordHasher<User> _passwordHasher;
    private readonly SeedSettings _seedSettings;
    private readonly ILogger<DbSeeder> _logger;

    public DbSeeder(
        KioskDbContext context,
        IPasswordHasher<User> passwordHasher,
        IOptions<SeedSettings> seedSettings,
        ILogger<DbSeeder> logger)
    {
        _context = context;
        _passwordHasher = passwordHasher;
        _seedSettings = seedSettings.Value;
        _logger = logger;
    }

    public async Task SeedAsync(CancellationToken cancellationToken = default)
    {
        if (!_context.Database.GetMigrations().Any())
        {
            throw new InvalidOperationException(
                "No EF Core migrations were found. Create the first one with: "
                + "dotnet ef migrations add InitialCreate --project src/SelfServiceKiosk.Api --output-dir Data/Migrations");
        }

        await _context.Database.MigrateAsync(cancellationToken);

        // --- Step 1: Admin accounts (passwords come from User Secrets) ---
        await EnsureAccountAsync(
            firstName: "Test",
            secondName: "User",
            email: TestUserEmail,
            role: UserRole.User,
            password: _seedSettings.UserPassword,
            cancellationToken: cancellationToken);

        await EnsureAccountAsync(
            firstName: "Test",
            secondName: "SuperUser",
            email: TestSuperUserEmail,
            role: UserRole.SuperUser,
            password: _seedSettings.SuperUserPassword,
            cancellationToken: cancellationToken);

        // --- Step 2: Fake test data (only if the tables are empty) ---
        await SeedFakeCategoriesAsync(cancellationToken);
        await SeedFakeProductsAsync(cancellationToken);
        await SeedFakeUsersAsync(cancellationToken);
    }

    private async Task EnsureAccountAsync(
        string firstName,
        string secondName,
        string email,
        UserRole role,
        string? password,
        CancellationToken cancellationToken)
    {
        var alreadyExists = await _context.Users.AnyAsync(user => user.Email == email, cancellationToken);
        if (alreadyExists)
        {
            return;
        }

        if (string.IsNullOrWhiteSpace(password))
        {
            _logger.LogWarning(
                "The {Role} test account was not created because its seed password is not configured. See README.md.",
                role);
            return;
        }

        var account = new User
        {
            FirstName = firstName,
            SecondName = secondName,
            Email = email,
            Role = role,
        };

        account.Password = _passwordHasher.HashPassword(account, password);

        _context.Users.Add(account);
        await _context.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Created the {Role} test account.", role);
    }

    // ========================================================================
    // FAKE DATA GENERATION WITH BOGUS
    // ========================================================================

    private async Task SeedFakeCategoriesAsync(CancellationToken cancellationToken)
    {
        // Idempotency: if any categories exist, don't seed again.
        if (await _context.Category.AnyAsync(cancellationToken))
        {
            _logger.LogInformation("Categories already exist. Skipping category seeding.");
            return;
        }

        // Use Bogus to pick random category names from its Commerce dataset.
        var faker = new Faker();
        var categoryNames = faker.Commerce.Categories(FakeCategoryCount);

        var categories = categoryNames.Select(name => new Category
        {
            Name = name
        }).ToList();

        _context.Category.AddRange(categories);
        await _context.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Seeded {Count} fake categories.", categories.Count);
    }

    private async Task SeedFakeProductsAsync(CancellationToken cancellationToken)
    {
        // Idempotency: if any products exist, don't seed again.
        if (await _context.Products.AnyAsync(cancellationToken))
        {
            _logger.LogInformation("Products already exist. Skipping product seeding.");
            return;
        }

        // We need existing category IDs to link products to categories.
        var categoryIds = await _context.Category
            .Select(c => c.CategoryId)
            .ToListAsync(cancellationToken);

        if (categoryIds.Count == 0)
        {
            _logger.LogWarning("No categories found. Skipping product seeding.");
            return;
        }

        // Build a Bogus faker for Products.
        var productFaker = new Faker<Product>()
            .RuleFor(p => p.Name, f => f.Commerce.ProductName())
            .RuleFor(p => p.Description, f => f.Commerce.ProductDescription())
            .RuleFor(p => p.Price, f => Math.Round(f.Random.Decimal(5, 500), 2))
            .RuleFor(p => p.StockQuantity, f => f.Random.Int(0, 200))
            .RuleFor(p => p.ProductImage, f => f.Image.PicsumUrl())
            .RuleFor(p => p.CategoryId, f => f.PickRandom(categoryIds));

        var products = productFaker.Generate(FakeProductCount);

        _context.Products.AddRange(products);
        await _context.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Seeded {Count} fake products.", products.Count);
    }

    private async Task SeedFakeUsersAsync(CancellationToken cancellationToken)
    {
        // Idempotency: We already seeded the two test accounts above.
        // If there are MORE than 2 users, then fake users already exist.
        var userCount = await _context.Users.CountAsync(cancellationToken);
        if (userCount > 2)
        {
            _logger.LogInformation("Fake users already exist. Skipping fake user seeding.");
            return;
        }

        // Use Bogus with the South African locale for realistic names.
        var userFaker = new Faker<User>("en_ZA")
            .RuleFor(u => u.FirstName, f => f.Person.FirstName)
            .RuleFor(u => u.SecondName, f => f.Person.LastName)
            .RuleFor(u => u.Email, f => f.Internet.Email())
            .RuleFor(u => u.Role, _ => UserRole.User); // Fake users are always regular Users.

        var fakeUsers = userFaker.Generate(FakeUserCount);

        // Hash the shared fake password for every user (never store plain text).
        foreach (var user in fakeUsers)
        {
            user.Password = _passwordHasher.HashPassword(user, FakeUserPassword);
        }

        _context.Users.AddRange(fakeUsers);
        await _context.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Seeded {Count} fake users.", fakeUsers.Count);
    }
}
