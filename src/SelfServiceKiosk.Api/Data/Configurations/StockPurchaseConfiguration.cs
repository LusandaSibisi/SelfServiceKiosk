using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Data.Configurations;

/// <summary>Table and column rules for <see cref="StockPurchase"/>.</summary>
public class StockPurchaseConfiguration : IEntityTypeConfiguration<StockPurchase>
{
    public void Configure(EntityTypeBuilder<StockPurchase> builder)
    {
        builder.ToTable("StockPurchases");

        builder.HasKey(purchase => purchase.Id);

        builder.Property(purchase => purchase.SupplierName)
            .IsRequired()
            .HasMaxLength(150);

        builder.Property(purchase => purchase.Quantity)
            .IsRequired();

        builder.Property(purchase => purchase.PurchaseDateUtc)
            .IsRequired();

        // Unit cost is money: decimal(18,2).
        builder.Property(purchase => purchase.UnitCost)
            .HasPrecision(18, 2)
            .IsRequired();

        // Keep historical purchase records even if a product is removed.
        builder.HasOne(purchase => purchase.Product)
            .WithMany(product => product.StockPurchases)
            .HasForeignKey(purchase => purchase.ProductId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}
