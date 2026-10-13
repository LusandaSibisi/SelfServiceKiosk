using System.ComponentModel.DataAnnotations;
using SelfServiceKiosk.Api.Enums;

namespace SelfServiceKiosk.Api.Models;

/// <summary>
/// Database entity for an account. 
/// </summary>
public class User
{
    public int UserId { get; set; } // PK

    public string FirstName { get; set; } = string.Empty;

    public string SecondName { get; set; } = string.Empty; // Changed from Surname

    /// <summary>Always stored trimmed and lower-case so lookups are case-insensitive.</summary>
    public string Email { get; set; } = string.Empty;

    /// <summary>Produced by ASP.NET Core Identity's password hasher. Never the plain password.</summary>
    public string Password { get; set; } = string.Empty; // Changed from PasswordHash

    public UserRole Role { get; set; } = UserRole.User;

    public bool IsActive { get; set; } = true; // Default: newly registered users are active

    // --- Navigation Properties ---
    public ICollection<Order> Orders { get; set; } = new List<Order>();
    public ICollection<Basket> Baskets { get; set; } = new List<Basket>();
    public ICollection<Transaction> Transactions { get; set; } = new List<Transaction>();
}
