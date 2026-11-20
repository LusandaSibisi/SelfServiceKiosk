using System.ComponentModel.DataAnnotations;

namespace SelfServiceKiosk.Api.DTOs
{
    public class CheckoutRequestDto
    {
        [Required]
        public string FulfilmentType { get; set; } = string.Empty; // "Delivery" or "Collection"

        // Only required if FulfilmentType is "Delivery"
        public string? DeliveryAddress { get; set; }
    }
}
