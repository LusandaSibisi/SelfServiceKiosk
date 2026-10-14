using System.ComponentModel.DataAnnotations;

namespace SelfServiceKiosk.Api.DTOs.Categories;

public class CreateCategoryRequestDto
{
    [Required(ErrorMessage = "Category name is required.")]
    [MaxLength(50, ErrorMessage = "Category name cannot exceed 50 characters.")]
    public string Name { get; set; } = string.Empty;
}
