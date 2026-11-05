using System.ComponentModel.DataAnnotations;

namespace SelfServiceKiosk.Api.DTOs.Wallet;

public class TopUpRequestDto
{
    [Required(ErrorMessage = "Amount is required.")]
    [Range(10.00, 5000.00, ErrorMessage ="Top-up amount must be between R10.00 and R5,000.00")]
    public decimal Amount { get; set; }
}
