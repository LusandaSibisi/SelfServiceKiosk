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

        builder.HasKey(order => order.Id);

        builder.Property(order => order.OrderDateUtc)
            .IsRequired();

        builder.Property(order => order.FulfillmentType)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(order => order.DeliveryAddress)
            .HasMaxLength(500);

        builder.Property(order => order.Status)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(order => order.IsActive)
            .IsRequired()
            .HasDefaultValue(true);

        // Money fields use decimal(18,2).
        builder.Property(order => order.TotalAmount)
            .HasPrecision(18, 2)
            .IsRequired();

        builder.Property(order => order.DeliveryFee)
            .HasPrecision(18, 2)
            .IsRequired();

        // Deleting an order removes its line items (they have no meaning on their own).
        builder.HasMany(order => order.OrderItems)
            .WithOne(item => item.Order)
            .HasForeignKey(item => item.OrderId)
            .OnDelete(DeleteBehavior.Cascade);

        // A transaction linked to an order keeps its history even if the order is removed.
        builder.HasMany(order => order.Transactions)
            .WithOne(transaction => transaction.Order)
            .HasForeignKey(transaction => transaction.OrderId)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
