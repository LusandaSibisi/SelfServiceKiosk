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
    public DbSet<Category> Category { get; set; }
    public DbSet<Product> Products { get; set; }
    public DbSet<Basket> Basket { get; set; }
    public DbSet<Order> Order { get; set; }
    public DbSet<OrderItem> OrderItem { get; set; }
    public DbSet<Transaction> Transaction { get; set; }
    public DbSet<StockPurchase> StockPurchases { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Picks up every IEntityTypeConfiguration<T> in this project automatically.
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(KioskDbContext).Assembly);

        // Explicitly configure decimal precision for the new running balance column
        modelBuilder.Entity<Transaction>()
            .Property(t => t.BalanceAfterTransaction)
            .HasColumnType("decimal(18,2)");
    }
}
