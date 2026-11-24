using System.Text.Json.Serialization;
using SelfServiceKiosk.Api.Data;
using SelfServiceKiosk.Api.Extensions;
using SelfServiceKiosk.Api.Middleware;
// Add these using statements for the Checkout services
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Repositories;
using SelfServiceKiosk.Api.Services;

var builder = WebApplication.CreateBuilder(args);

// ---------------------------------------------------------------------------
// 1. Register services (dependency injection). See Extensions/ServiceCollectionExtensions.cs
// ---------------------------------------------------------------------------
builder.Services
    .AddKioskDatabase(builder.Configuration)
    .AddKioskAuthentication(builder.Configuration)
    .AddKioskServices(builder.Configuration)
    .AddKioskCors(builder.Configuration)
    .AddKioskSwagger();

// --- ADDED: Register Checkout Services ---
builder.Services.AddScoped<ICheckoutRepository, CheckoutRepository>();
builder.Services.AddScoped<ICheckoutService, CheckoutService>();
// -----------------------------------------

builder.Services.AddScoped<IOrderRepository, OrderRepository>();
builder.Services.AddScoped<IOrderService, OrderService>();

builder.Services
    .AddControllers()
    .AddJsonOptions(options =>
    {
        // Send enums as their names ("SuperUser") instead of numbers (2).
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter());
    });

// 1. Define the CORS policy
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.WithOrigins("http://localhost:5173") // The React app's address
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();

// ---------------------------------------------------------------------------
// 2. Build the request pipeline. The order of these lines matters.
// ---------------------------------------------------------------------------
app.UseMiddleware<ExceptionHandlingMiddleware>();

// We need to explicitly allow the browser to fetch images without needing a JWT token.
app.UseStaticFiles(new StaticFileOptions
{
    OnPrepareResponse = ctx =>
    {
        ctx.Context.SetEndpoint(null);
    }
});

app.UseHsts();
app.UseHttpsRedirection();

if (app.Environment.IsDevelopment())
{
    // Swagger sits before authentication so the page itself needs no token.
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseCors(ServiceCollectionExtensions.FrontendCorsPolicy);

app.UseAuthentication();
app.UseAuthorization();
app.UseCors("AllowReactApp");

app.MapControllers();

// ---------------------------------------------------------------------------
// 3. Development only: apply migrations and create the two test accounts.
// ---------------------------------------------------------------------------
if (app.Environment.IsDevelopment())
{
    using var scope = app.Services.CreateScope();
    var seeder = scope.ServiceProvider.GetRequiredService<DbSeeder>();
    await seeder.SeedAsync();
}

await app.RunAsync();

/// <summary>Exposed so integration tests can start the API with WebApplicationFactory.</summary>
public partial class Program
{
}
