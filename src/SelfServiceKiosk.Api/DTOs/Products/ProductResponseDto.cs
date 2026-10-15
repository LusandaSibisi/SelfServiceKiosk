namespace SelfServiceKiosk.Api.DTOs.Products;

public class ProductResponseDto
{
    public int CategoryId { get; set; }
    public int ProductId { get; set; }
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; }
    public string Description { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int StockQuantity { get; set; }
    public string ProductImage { get; set; } = string.Empty;
    public string CategoryName { get; set; } = string.Empty;
}
