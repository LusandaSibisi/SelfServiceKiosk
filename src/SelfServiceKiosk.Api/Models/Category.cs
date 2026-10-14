using System.ComponentModel.DataAnnotations;

namespace SelfServiceKiosk.Api.Models;

/// <summary>
/// Database entity for a product category.
/// </summary>
public class Category
{
    public int CategoryId { get; set; } // PK

    [MaxLength(50)]
    public string Name { get; set; } = string.Empty;

    public bool IsActive { get; set; } = true;

    // Navigation Property
    public ICollection<Product> Products { get; set; } = new List<Product>();
}
