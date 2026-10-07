namespace SelfServiceKiosk.Api.Models;

/// <summary>
/// Database entity for items currently in a user's cart.
/// </summary>
public class Basket
{
    public int BasketId { get; set; } // PK
    public int UserId { get; set; } // FK
    public int ProductId { get; set; } // FK

    public int UserId { get; set; }

    public int ProductId { get; set; }

    public int Quantity { get; set; }
    public decimal Amount { get; set; }

    // Navigation Properties
    public User User { get; set; } = null!;
    public Product Product { get; set; } = null!;
}
