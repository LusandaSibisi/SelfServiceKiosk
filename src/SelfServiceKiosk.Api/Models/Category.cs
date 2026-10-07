using System.ComponentModel.DataAnnotations;

namespace SelfServiceKiosk.Api.Models;

public class Category
{
    public int CategoryId { get; set; } // PK

    [MaxLength(50)]
    public string Name { get; set; } = string.Empty;

    // Navigation Property
    public ICollection<Product> Products { get; set; } = new List<Product>();
}
