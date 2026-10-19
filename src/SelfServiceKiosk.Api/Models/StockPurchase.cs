namespace SelfServiceKiosk.Api.Models;

/// <summary>
/// Database entity for restocking records (inventory management).
/// </summary>
public class StockPurchase
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public string SupplierName { get; set; } = string.Empty;

    // Positive for normal purchases. Positive or negative for corrections.
    public int Quantity { get; set; }

    public decimal UnitCost { get; set; }
    public DateTime PurchaseDateUtc { get; set; }

    // --- NEW FIELDS FOR CORRECTIONS ---

    /// <summary>Links this correction to the original mistake.</summary>
    public int? OriginalPurchaseId { get; set; }

    /// <summary>Required when this record is a correction.</summary>
    public string? Reason { get; set; }

    // Navigation Properties
    public Product Product { get; set; } = null!;

    // Self-referencing navigation to the original purchase
    public StockPurchase? OriginalPurchase { get; set; }
}
