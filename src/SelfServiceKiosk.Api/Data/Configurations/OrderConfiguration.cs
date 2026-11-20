
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Data.Configurations;

/// <summary>Table and column rules for <see cref="Order"/>.</summary>
public class OrderConfiguration : IEntityTypeConfiguration<Order>
{
    public void Configure(EntityTypeBuilder<Order> builder)
    {
        builder.ToTable("Orders");
        builder.HasKey(o => o.OrderId);

        // Existing order properties
        builder.Property(o => o.Status)
               .HasMaxLength(20)
               .IsRequired();

        builder.Property(o => o.TotalAmount)
               .HasColumnType("decimal(18,2)");

        // Collection or Delivery
        builder.Property(o => o.FulfilmentType)
               .HasMaxLength(20)
               .IsRequired();

        // Only required when the customer chooses delivery
        builder.Property(o => o.DeliveryAddress)
               .HasMaxLength(500)
               .IsRequired(false);

        // Relationship: One User has many Orders
        builder.HasOne(o => o.User)
               .WithMany(u => u.Orders)
               .HasForeignKey(o => o.UserId);
    }
}
