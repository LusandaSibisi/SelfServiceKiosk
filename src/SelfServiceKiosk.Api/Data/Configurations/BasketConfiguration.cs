using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Data.Configurations;

/// <summary>Table and column rules for <see cref="Basket"/>.</summary>
public class BasketConfiguration : IEntityTypeConfiguration<Basket>
{
    public void Configure(EntityTypeBuilder<Basket> builder)
    {
        builder.ToTable("Baskets");

        builder.HasKey(basket => basket.Id);

        builder.Property(basket => basket.Quantity)
            .IsRequired();

        builder.Property(basket => basket.AddedAtUtc)
            .IsRequired();

        // If a product is removed, its basket rows go with it.
        builder.HasOne(basket => basket.Product)
            .WithMany(product => product.Baskets)
            .HasForeignKey(basket => basket.ProductId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
