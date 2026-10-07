using SelfServiceKiosk.Api.Enums;

namespace SelfServiceKiosk.Api.Models;

/// <summary>
/// Database entity for a customer order.
/// </summary>
public class Order
{
    public int Id { get; set; }

    public int UserId { get; set; }

    public DateTime OrderDateUtc { get; set; }

    public decimal TotalAmount { get; set; }

    public decimal DeliveryFee { get; set; }

    /// <summary>E.g., "Delivery", "Pickup".</summary>
    public string FulfillmentType { get; set; } = string.Empty;

    public string DeliveryAddress { get; set; } = string.Empty;

    /// <summary>E.g., "Pending", "Completed", "Cancelled".</summary>
    public string Status { get; set; } = string.Empty;

    public bool IsActive { get; set; } = true;

    // Navigation Properties
    public User User { get; set; } = null!;
    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
    public ICollection<Transaction> Transactions { get; set; } = new List<Transaction>();
}
