namespace SelfServiceKiosk.Api.Models;

/// <summary>
/// Database entity for a product category.
/// </summary>
public class Category
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;

    /// <summary>Soft delete flag to hide categories without removing historical data.</summary>
    public bool IsActive { get; set; } = true;

    // Navigation Properties
    public ICollection<Product> Products { get; set; } = new List<Product>();
}
