using System.ComponentModel.DataAnnotations;

namespace SelfServiceKiosk.Api.DTOs.StockPurchases;

public class CreateStockPurchaseRequestDto
{
    [Required]
    public int ProductId { get; set; }

    [Required(ErrorMessage = "Supplier name is required.")]
    [MaxLength(100)]
    public string SupplierName { get; set; } = string.Empty;

    [Required]
    [Range(1, int.MaxValue, ErrorMessage = "Quantity must be greater than zero.")]
    public int Quantity { get; set; }

    [Required]
    [Range(0.01, 1000000, ErrorMessage = "Unit cost must be a positive decimal.")]
    public decimal UnitCost { get; set; }

    [Required]
    public DateTime PurchaseDateUtc { get; set; }
}
