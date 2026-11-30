using System.ComponentModel.DataAnnotations;

namespace SelfServiceKiosk.Api.DTOs
{
    public class AdminCheckoutRequestDto
    {
        [Required]
        public int TargetUserId { get; set; }

        [Required]
        public string FulfilmentType { get; set; } = string.Empty; // "Delivery" or "Collection"

        public string? DeliveryAddress { get; set; }

        // REMOVE THE 'ITEMS' PROPERTY ENTIRELY
    }
}
