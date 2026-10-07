namespace SelfServiceKiosk.Api.Models;

public class OrderItem
{
    public int OrderItemId { get; set; } // PK
    public int OrderId { get; set; } // FK
    public int ProductId { get; set; } // FK

    public decimal UnitPrice { get; set; }

    // Navigation Properties
    public Order Order { get; set; } = null!;
    public Product Product { get; set; } = null!;
}
