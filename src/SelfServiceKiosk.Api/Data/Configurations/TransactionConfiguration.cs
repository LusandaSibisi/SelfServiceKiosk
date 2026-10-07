using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Data.Configurations;

/// <summary>Table and column rules for <see cref="Transaction"/>.</summary>
public class TransactionConfiguration : IEntityTypeConfiguration<Transaction>
{
    public void Configure(EntityTypeBuilder<Transaction> builder)
    {
        builder.ToTable("Transactions");

        builder.HasKey(transaction => transaction.Id);

        builder.Property(transaction => transaction.TransactionType)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(transaction => transaction.Reference)
            .HasMaxLength(100);

        builder.Property(transaction => transaction.CreatedAtUtc)
            .IsRequired();

        // Money uses decimal(18,2).
        builder.Property(transaction => transaction.Amount)
            .HasPrecision(18, 2)
            .IsRequired();

        // The ERD shows OrderId as nullable: a transaction can exist without an order
        // (for example, a wallet top-up). Deleting the order only clears the link.
        builder.HasOne(transaction => transaction.Order)
            .WithMany(order => order.Transactions)
            .HasForeignKey(transaction => transaction.OrderId)
            .IsRequired(false)
            .OnDelete(DeleteBehavior.SetNull);
    }
}
