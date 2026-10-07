using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Data.Configurations;

/// <summary>Table and column rules for <see cref="Transaction"/>.</summary>
public class TransactionConfiguration : IEntityTypeConfiguration<Transaction>
{
    public void Configure(EntityTypeBuilder<Transaction> builder)
    {
        // Note: Your ERD says "Transaction" (singular), so we use that here.
        builder.ToTable("Transaction");
        builder.HasKey(t => t.TransactionId);

        // String lengths from ERD
        builder.Property(t => t.Reference).HasMaxLength(50);
        builder.Property(t => t.TransactionType).HasMaxLength(20);

        // Money field
        builder.Property(t => t.TransactionAmount).HasColumnType("decimal(18,2)");

        // Relationship: One User has many Transactions
        builder.HasOne(t => t.User)
               .WithMany(u => u.Transactions)
               .HasForeignKey(t => t.UserId);
    }
}
