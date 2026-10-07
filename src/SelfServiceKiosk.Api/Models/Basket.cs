namespace SelfServiceKiosk.Api.Models;

public class Basket
{
    public int BasketId { get; set; } // PK
    public int UserId { get; set; } // FK
    public int ProductId { get; set; } // FK

    public int Quantity { get; set; }
    public decimal Amount { get; set; }

    // Navigation Properties
    public User User { get; set; } = null!;
    public Product Product { get; set; } = null!;
}
