using System.ComponentModel.DataAnnotations;

namespace SelfServiceKiosk.Api.Models;

public class Order
{
    public int OrderId { get; set; } // PK
    public int UserId { get; set; } // FK

    public decimal TotalAmount { get; set; }
    public DateTime DeliveryTime { get; set; }

    [MaxLength(20)]
    public string Status { get; set; } = string.Empty;

    // Navigation Properties
    public User User { get; set; } = null!;
    public ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
}
