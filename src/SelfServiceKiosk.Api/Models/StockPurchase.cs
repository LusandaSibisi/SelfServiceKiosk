namespace SelfServiceKiosk.Api.Models;

/// <summary>
/// Database entity for restocking records (inventory management).
/// </summary>
public class StockPurchase
{
    public int Id { get; set; }

    public int ProductId { get; set; }

    public string SupplierName { get; set; } = string.Empty;

    public int Quantity { get; set; }

    public decimal UnitCost { get; set; }

    public DateTime PurchaseDateUtc { get; set; }

    // Navigation Property
    public Product Product { get; set; } = null!;
}
