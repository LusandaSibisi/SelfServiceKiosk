using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SelfServiceKiosk.Api.DTOs.Products;
using SelfServiceKiosk.Api.Enums;
using SelfServiceKiosk.Api.Interfaces;

namespace SelfServiceKiosk.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = nameof(UserRole.SuperUser))]
public class ProductsController : ControllerBase
{
    private readonly IProductService _productService;

    public ProductsController(IProductService productService)
    {
        _productService = productService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] int? categoryId = null,
        [FromQuery] bool? isActive = null, [FromQuery] string? search = null, [FromQuery] int? maxStock = null,
        CancellationToken cancellationToken = default)
    {
        var (items, total) = await _productService.GetPagedAsync(page, pageSize, categoryId, isActive, search, maxStock, cancellationToken);
        return Ok(new { page, pageSize, totalCount = total, items });
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProductResponseDto>> GetById(int id, CancellationToken cancellationToken)
        => Ok(await _productService.GetByIdAsync(id, cancellationToken));

    [HttpPost]
    public async Task<ActionResult<ProductResponseDto>> Create(
        [FromBody] CreateProductRequestDto request, CancellationToken cancellationToken)
    {
        var created = await _productService.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = created.ProductId }, created);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<ProductResponseDto>> Update(
        int id, [FromBody] UpdateProductRequestDto request, CancellationToken cancellationToken)
        => Ok(await _productService.UpdateAsync(id, request, cancellationToken));

    [HttpDelete("{id:int}")]
    public async Task<ActionResult<ProductResponseDto>> Delete(int id, CancellationToken cancellationToken)
        => Ok(await _productService.DeactivateAsync(id, cancellationToken));

    [HttpPost("{id:int}/reactivate")]
    public async Task<ActionResult<ProductResponseDto>> Reactivate(int id, CancellationToken cancellationToken)
        => Ok(await _productService.ReactivateAsync(id, cancellationToken));

    [HttpGet("category/{categoryId:int}")]
    [AllowAnonymous]
    public async Task<IActionResult> BrowseCategory(
        int categoryId, [FromQuery] int page = 1, [FromQuery] int pageSize = 10, CancellationToken cancellationToken = default)
    {
        var (items, total) = await _productService.BrowseCategoryAsync(categoryId, page, pageSize, cancellationToken);
        return Ok(new { page, pageSize, totalCount = total, items });
    }

    [HttpGet("public")]
    [AllowAnonymous]
    public async Task<IActionResult> GetAllPublic(
        [FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string? search = null, CancellationToken cancellationToken = default)
    {
        var (items, total) = await _productService.GetAllPublicAsync(page, pageSize, search, cancellationToken);
        return Ok(new { page, pageSize, totalCount = total, items });
    }

    [HttpPost("{id:int}/upload-image")]
    [Consumes("multipart/form-data")]
    public async Task<IActionResult> UploadImage(
        int id, [FromForm] UploadImageRequestDto request, CancellationToken cancellationToken)
    {
        var imageUrl = await _productService.UploadImageAsync(id, request.File, cancellationToken);
        return Ok(new { Message = "Image uploaded successfully", ImageUrl = imageUrl });
    }
}
