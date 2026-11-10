namespace SelfServiceKiosk.Api.DTOs.Products;

public class ProductBrowseDto
{
    public int ProductId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public string ProductImage { get; set; } = string.Empty;
    public bool InStock { get; set; }
    public int StockQuantity { get; set; }
}
