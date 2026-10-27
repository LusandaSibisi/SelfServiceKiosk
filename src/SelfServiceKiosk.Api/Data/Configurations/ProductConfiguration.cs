using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Data.Configurations;

/// <summary>Table and column rules for <see cref="Product"/>.</summary>
public class ProductConfiguration : IEntityTypeConfiguration<Product>
{
    public void Configure(EntityTypeBuilder<Product> builder)
    {
        builder.ToTable("Product");
        builder.HasKey(p => p.ProductId);
        builder.Property(p => p.Name).HasMaxLength(100).IsRequired();
        builder.Property(p => p.IsActive).HasDefaultValue(true).IsRequired();

        // THE FIX: Removed .HasColumnName("ImageUrl") because the DB uses ProductImage
        builder.Property(p => p.ProductImage).HasMaxLength(255);

        // Money decimal precision
        builder.Property(p => p.Price).HasColumnType("decimal(18,2)");

        // Relationship
        builder.HasOne(p => p.Category)
               .WithMany(c => c.Products)
               .HasForeignKey(p => p.CategoryId);

        // Composite index for fast catalogue lookups
        builder.HasIndex(p => new { p.CategoryId, p.IsActive });
    }
}
