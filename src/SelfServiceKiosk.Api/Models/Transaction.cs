using System.ComponentModel.DataAnnotations;

namespace SelfServiceKiosk.Api.Models;

/// <summary>
/// Database entity for payment records. Can be linked to an order, or standalone (e.g., top-ups).
/// </summary>
public class Transaction
{
    public int TransactionId { get; set; } // PK

    public decimal TransactionAmount { get; set; }

    [MaxLength(50)]
    public string Reference { get; set; } = string.Empty;

    [MaxLength(20)]
    public string TransactionType { get; set; } = string.Empty; // Credit or Debit

    public int UserId { get; set; } // FK

    public DateTime Timestamp { get; set; } = DateTime.UtcNow;

    public decimal BalanceAfterTransaction { get; set; }

    // Navigation Property
    public User User { get; set; } = null!;
    public Order? Order { get; set; }
}
