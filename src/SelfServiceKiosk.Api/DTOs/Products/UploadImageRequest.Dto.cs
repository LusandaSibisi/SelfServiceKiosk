using Microsoft.AspNetCore.Http;

namespace SelfServiceKiosk.Api.DTOs.Products;

public class UploadImageRequestDto
{
    public IFormFile File { get; set; } = null!;
}
