namespace SelfServiceKiosk.Api.DTOs.StockPurchases;

public class StockPurchaseResponseDto
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string SupplierName { get; set; } = string.Empty;
    public int Quantity { get; set; }
    public decimal UnitCost { get; set; }
    public DateTime PurchaseDateUtc { get; set; }
    public int? OriginalPurchaseId { get; set; }
    public string? Reason { get; set; }
    public bool IsCorrection => OriginalPurchaseId.HasValue;
}
