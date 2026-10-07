using System.ComponentModel.DataAnnotations;

namespace SelfServiceKiosk.Api.Models;

public class Transaction
{
    public int TransactionId { get; set; } // PK

    public decimal TransactionAmount { get; set; }

    [MaxLength(50)]
    public string Reference { get; set; } = string.Empty;

    [MaxLength(20)]
    public string TransactionType { get; set; } = string.Empty;

    public int UserId { get; set; } // FK

    // Navigation Property
    public User User { get; set; } = null!;
}
