using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Data.Configurations;

public class StockPurchaseConfiguration : IEntityTypeConfiguration<StockPurchase>
{
    public void Configure(EntityTypeBuilder<StockPurchase> builder)
    {
        builder.ToTable("StockPurchases");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.SupplierName).HasMaxLength(100).IsRequired();
        builder.Property(x => x.Reason).HasMaxLength(255);
        builder.Property(x => x.UnitCost).HasColumnType("decimal(18,2)");

        // Explicitly map Product relationship
        builder.HasOne(x => x.Product)
               .WithMany()
               .HasForeignKey(x => x.ProductId)
               .OnDelete(DeleteBehavior.Restrict);

        // Explicitly map self-referencing relationship
        builder.HasOne(x => x.OriginalPurchase)
               .WithMany()
               .HasForeignKey(x => x.OriginalPurchaseId)
               .OnDelete(DeleteBehavior.Restrict);
    }
}
