using System.ComponentModel.DataAnnotations;

namespace SelfServiceKiosk.Api.Models;

/// <summary>
/// Database entity for a customer order.
/// </summary>
public class Order
{
    public int OrderId { get; set; } // PK
    public int UserId { get; set; } // FK

    public int UserId { get; set; }

    public DateTime OrderDateUtc { get; set; }

    public decimal TotalAmount { get; set; }
    public DateTime DeliveryTime { get; set; }

    [MaxLength(20)]
    public string Status { get; set; } = string.Empty;

    public bool IsActive { get; set; } = true;

    // Navigation Properties
    public User User { get; set; } = null!;
    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
    public ICollection<Transaction> Transactions { get; set; } = new List<Transaction>();
}
