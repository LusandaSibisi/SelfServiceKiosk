
using System.ComponentModel.DataAnnotations;

namespace SelfServiceKiosk.Api.DTOs.Checkout;

public class CheckoutPreviewRequestDto
{
    [Required]
    public string FulfilmentType { get; set; } = "Collection";

    public string? DeliveryAddress { get; set; }
}
