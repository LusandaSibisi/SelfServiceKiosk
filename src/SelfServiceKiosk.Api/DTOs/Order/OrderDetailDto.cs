namespace SelfServiceKiosk.Api.DTOs
{
    public class OrderItemDto
    {
        public int ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal LineTotal { get; set; }
    }

    public class OrderDetailsDto : OrderDto
    {
        public decimal Subtotal { get; set; }
        public decimal DeliveryFee { get; set; }
        public string? DeliveryAddress { get; set; }
        public List<OrderItemDto> Items { get; set; } = new();
    }
}
