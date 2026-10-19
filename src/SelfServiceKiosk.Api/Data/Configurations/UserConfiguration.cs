using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Data.Configurations;

public class UserConfiguration : IEntityTypeConfiguration<User>
{
    public void Configure(EntityTypeBuilder<User> builder)
    {
        builder.ToTable("User");
        builder.HasKey(u => u.UserId);

        builder.Property(u => u.FirstName).HasMaxLength(50).IsRequired();
        builder.Property(u => u.SecondName).HasMaxLength(50).IsRequired();
        builder.Property(u => u.Email).HasMaxLength(50).IsRequired();
        builder.Property(u => u.Password).HasMaxLength(100).IsRequired();
        builder.Property(u => u.IsActive).HasDefaultValue(true).IsRequired();

        // --- THIS IS THE CRITICAL LINE ---
        // It tells EF Core to save the enum as text (varchar), not as a number (int).
        builder.Property(u => u.Role)
               .HasMaxLength(50)
               .HasConversion<string>()
               .IsRequired();

        // Unique Index on Email
        builder.HasIndex(u => u.Email).IsUnique();
        builder.HasIndex(u => u.FirstName);
        builder.HasIndex(u => u.SecondName);
    }
}
