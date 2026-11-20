namespace SelfServiceKiosk.Api.DTOs.Checkout;

public class CheckoutPreviewResponseDto
{
    public decimal Subtotal { get; set; }

    public decimal DeliveryFee { get; set; }

    public decimal Total { get; set; }

    public string FulfilmentType { get; set; } = string.Empty;
}
