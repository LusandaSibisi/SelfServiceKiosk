namespace SelfServiceKiosk.Api.Models;

/// <summary>
/// Database entity for individual line items within an order.
/// </summary>
public class OrderItem
{
    public int Id { get; set; }

    public int OrderId { get; set; }

    public int ProductId { get; set; }

    public int Quantity { get; set; }

    /// <summary>Price at the time of purchase (historical record).</summary>
    public decimal UnitPrice { get; set; }

    // Navigation Properties
    public Order Order { get; set; } = null!;
    public Product Product { get; set; } = null!;
}
