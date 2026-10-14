namespace SelfServiceKiosk.Api.DTOs.Categories;

public class CategoryResponseDto
{
    public int CategoryId { get; set; }
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; }
}
