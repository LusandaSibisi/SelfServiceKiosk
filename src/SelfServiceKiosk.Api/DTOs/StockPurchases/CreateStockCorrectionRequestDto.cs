using System.ComponentModel.DataAnnotations;

namespace SelfServiceKiosk.Api.DTOs.StockPurchases;

public class CreateStockCorrectionRequestDto
{
    [Required(ErrorMessage = "Adjustment quantity is required.")]
    public int QuantityAdjustment { get; set; }

    [Required(ErrorMessage = "Reason is required for corrections.")]
    [MaxLength(255)]
    public string Reason { get; set; } = string.Empty;

    [Required]
    public DateTime CorrectionDateUtc { get; set; }
}
