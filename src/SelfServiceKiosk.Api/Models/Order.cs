
using System.ComponentModel.DataAnnotations;

namespace SelfServiceKiosk.Api.Models;

/// <summary>
/// Database entity for a customer order.
/// </summary>
public class Order
{
    public int OrderId { get; set; } // PK
    public int UserId { get; set; } // FK
    public DateTime OrderDateUtc { get; set; }

    public decimal TotalAmount { get; set; }
    public DateTime DeliveryTime { get; set; }

    [MaxLength(20)]
    public string Status { get; set; } = string.Empty;

    // Collection or Delivery
    [MaxLength(20)]
    public string FulfilmentType { get; set; } = string.Empty;

    // Only required when FulfilmentType is Delivery
    [MaxLength(500)]
    public string? DeliveryAddress { get; set; }

    public bool IsActive { get; set; } = true;

    // Navigation Properties
    public User User { get; set; } = null!;
    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
    public ICollection<Transaction> Transactions { get; set; } = new List<Transaction>();
}
