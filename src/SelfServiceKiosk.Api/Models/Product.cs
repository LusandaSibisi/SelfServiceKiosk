namespace SelfServiceKiosk.Api.Models;

/// <summary>
/// Database entity for a product available in the kiosk.
/// </summary>
public class Product
{
    public int Id { get; set; }

    public int CategoryId { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public decimal Price { get; set; }

    public string ImageUrl { get; set; } = string.Empty;

    /// <summary>Current physical stock available for purchase.</summary>
    public int StockQuantity { get; set; }

    /// <summary>Indicates if the product can currently be purchased (e.g., in stock).</summary>
    public bool IsAvailable { get; set; }

    /// <summary>Soft delete flag.</summary>
    public bool IsActive { get; set; } = true;

    // Navigation Properties
    public Category Category { get; set; } = null!;
    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
    public ICollection<Basket> Baskets { get; set; } = new List<Basket>();
    public ICollection<StockPurchase> StockPurchases { get; set; } = new List<StockPurchase>();
}
