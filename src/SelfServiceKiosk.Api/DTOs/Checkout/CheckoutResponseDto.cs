namespace SelfServiceKiosk.Api.DTOs
{
    public class CheckoutResponseDto
    {
        public int OrderId { get; set; }
        public string Status { get; set; } = string.Empty;
        public string FulfilmentType { get; set; } = string.Empty;
        public decimal Subtotal { get; set; }
        public decimal DeliveryFee { get; set; }
        public decimal TotalAmount { get; set; }
    }
}
