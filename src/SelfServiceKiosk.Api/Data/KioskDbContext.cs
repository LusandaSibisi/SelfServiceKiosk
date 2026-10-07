using Microsoft.EntityFrameworkCore;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Data;

/// <summary>
/// The EF Core unit of work. Add one DbSet per entity; put column rules (lengths, indexes,
/// relationships) in a class under Data/Configurations rather than in this file.
/// </summary>
public class KioskDbContext : DbContext
{
    public KioskDbContext(DbContextOptions<KioskDbContext> options)
        : base(options)
    {
    }

    public DbSet<User> Users => Set<User>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();
    public DbSet<Transaction> Transactions => Set<Transaction>();
    public DbSet<Basket> Baskets => Set<Basket>();
    public DbSet<StockPurchase> StockPurchases => Set<StockPurchase>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Picks up every IEntityTypeConfiguration<T> in this project automatically.
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(KioskDbContext).Assembly);
    }
}
