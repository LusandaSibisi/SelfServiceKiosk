using System.ComponentModel.DataAnnotations;

namespace SelfServiceKiosk.Api.Models;

/// <summary>
/// Database entity for a product available in the kiosk.
/// </summary>
public class Product
{
    public int ProductId { get; set; } // PK
    public int CategoryId { get; set; } // FK

    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public decimal Price { get; set; }

    public string ImageUrl { get; set; } = string.Empty;

    /// <summary>Current physical stock available for purchase.</summary>
    public int StockQuantity { get; set; }

    [MaxLength(255)]
    public string ProductImage { get; set; } = string.Empty;

    /// <summary>Soft delete flag.</summary>
    public bool IsActive { get; set; } = true;

    // Navigation Properties
    public Category Category { get; set; } = null!;
    public ICollection<Basket> Baskets { get; set; } = new List<Basket>();
    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
    public ICollection<Basket> Baskets { get; set; } = new List<Basket>();
    public ICollection<StockPurchase> StockPurchases { get; set; } = new List<StockPurchase>();
}
