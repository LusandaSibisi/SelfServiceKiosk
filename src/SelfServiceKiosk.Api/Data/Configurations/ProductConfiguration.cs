using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Data.Configurations;

/// <summary>Table and column rules for <see cref="Product"/>.</summary>
public class ProductConfiguration : IEntityTypeConfiguration<Product>
{
    public void Configure(EntityTypeBuilder<Product> builder)
    {
        builder.ToTable("Products");

        builder.HasKey(product => product.Id);

        builder.Property(product => product.Name)
            .IsRequired()
            .HasMaxLength(150);

        builder.Property(product => product.Description)
            .HasMaxLength(1000);

        builder.Property(product => product.ImageUrl)
            .HasMaxLength(500);

        builder.Property(product => product.StockQuantity)
            .IsRequired();

        builder.Property(product => product.IsAvailable)
            .IsRequired()
            .HasDefaultValue(true);

        builder.Property(product => product.IsActive)
            .IsRequired()
            .HasDefaultValue(true);

        // Money is stored as decimal(18,2) so that values never lose cents to rounding.
        builder.Property(product => product.Price)
            .HasPrecision(18, 2)
            .IsRequired();

        // A category cannot be deleted while products still reference it.
        builder.HasOne(product => product.Category)
            .WithMany(category => category.Products)
            .HasForeignKey(product => product.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
