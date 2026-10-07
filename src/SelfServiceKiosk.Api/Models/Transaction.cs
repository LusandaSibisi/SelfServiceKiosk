namespace SelfServiceKiosk.Api.Models;

/// <summary>
/// Database entity for payment records. Can be linked to an order, or standalone (e.g., top-ups).
/// </summary>
public class Transaction
{
    public int Id { get; set; }

    public int UserId { get; set; }

    /// <summary>Nullable because a transaction might not always be tied to a specific order (e.g., wallet top-up).</summary>
    public int? OrderId { get; set; }

    public decimal Amount { get; set; }

    /// <summary>E.g., "Payment", "Refund".</summary>
    public string TransactionType { get; set; } = string.Empty;

    /// <summary>External payment gateway reference ID.</summary>
    public string Reference { get; set; } = string.Empty;

    public DateTime CreatedAtUtc { get; set; }

    // Navigation Properties
    public User User { get; set; } = null!;
    public Order? Order { get; set; }
}
