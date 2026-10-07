using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Data.Configurations;

/// <summary>Table and column rules for <see cref="Basket"/>.</summary>
public class BasketConfiguration : IEntityTypeConfiguration<Basket>
{
    public void Configure(EntityTypeBuilder<Basket> builder)
    {
        builder.ToTable("Basket");
        builder.HasKey(b => b.BasketId);

        // Money field
        builder.Property(b => b.Amount).HasColumnType("decimal(18,2)");

        // Relationships
        builder.HasOne(b => b.User)
               .WithMany(u => u.Baskets)
               .HasForeignKey(b => b.UserId);

        builder.HasOne(b => b.Product)
               .WithMany(p => p.Baskets)
               .HasForeignKey(b => b.ProductId);
    }
}
