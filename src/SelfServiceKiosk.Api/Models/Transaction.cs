using System.ComponentModel.DataAnnotations;

namespace SelfServiceKiosk.Api.Models;

public class Transaction
{
    public int TransactionId { get; set; } // PK

    // FIX: Changed from string to int
    public int UserId { get; set; }

    public decimal TransactionAmount { get; set; }

    [MaxLength(50)]
    public string Reference { get; set; } = string.Empty;

    [MaxLength(20)]
    public string TransactionType { get; set; } = string.Empty; // Credit or Debit

    public DateTime Timestamp { get; set; } = DateTime.UtcNow;

    public decimal BalanceAfterTransaction { get; set; }

    // Navigation Property
    public User User { get; set; } = null!;
    public Order? Order { get; set; }
}
