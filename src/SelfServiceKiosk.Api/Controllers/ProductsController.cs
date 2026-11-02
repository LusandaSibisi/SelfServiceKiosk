using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SelfServiceKiosk.Api.DTOs.Products;
using SelfServiceKiosk.Api.Enums;
using SelfServiceKiosk.Api.Interfaces;

namespace SelfServiceKiosk.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = nameof(UserRole.SuperUser))] // Admin only by default
public class ProductsController : ControllerBase
{
    private readonly IProductService _productService;

    public ProductsController(IProductService productService)
    {
        _productService = productService;
    }

    /// <summary>Lists all products for admins (paginated, filterable).</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<ProductResponseDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] int? categoryId = null,
        [FromQuery] bool? isActive = null,
        CancellationToken cancellationToken = default)
    {
        var (items, total) = await _productService.GetPagedAsync(page, pageSize, categoryId, isActive, cancellationToken);
        return Ok(new { page, pageSize, totalCount = total, items });
    }

    [HttpGet("{id:int}")]
    [ProducesResponseType(typeof(ProductResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ProductResponseDto>> GetById(int id, CancellationToken cancellationToken)
    {
        var product = await _productService.GetByIdAsync(id, cancellationToken);
        return Ok(product);
    }

    [HttpPost]
    [ProducesResponseType(typeof(ProductResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ProductResponseDto>> Create(
        [FromBody] CreateProductRequestDto request,
        CancellationToken cancellationToken)
    {
        var created = await _productService.CreateAsync(request, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = created.ProductId }, created);
    }

    [HttpPut("{id:int}")]
    [ProducesResponseType(typeof(ProductResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ProductResponseDto>> Update(
        int id,
        [FromBody] UpdateProductRequestDto request,
        CancellationToken cancellationToken)
    {
        var updated = await _productService.UpdateAsync(id, request, cancellationToken);
        return Ok(updated);
    }

    /// <summary>Soft delete: sets IsActive = false. The row is never removed (BR-10).</summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(typeof(ProductResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ProductResponseDto>> Delete(int id, CancellationToken cancellationToken)
    {
        var deactivated = await _productService.DeactivateAsync(id, cancellationToken);
        return Ok(deactivated);
    }

    [HttpPost("{id:int}/reactivate")]
    [ProducesResponseType(typeof(ProductResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ProductResponseDto>> Reactivate(int id, CancellationToken cancellationToken)
    {
        var reactivated = await _productService.ReactivateAsync(id, cancellationToken);
        return Ok(reactivated);
    }

    /// <summary>Browse active, in-stock products in a specific category (Public).</summary>
    [HttpGet("category/{categoryId:int}")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(IReadOnlyList<ProductBrowseDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> BrowseCategory(
        int categoryId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        CancellationToken cancellationToken = default)
    {
        var (items, total) = await _productService.BrowseCategoryAsync(categoryId, page, pageSize, cancellationToken);
        return Ok(new { page, pageSize, totalCount = total, items });
    }

    // ========================================================================
    // NEW: Fetch ALL Active Products for the Public User Dashboard
    // ========================================================================
    /// <summary>Fetches ALL active products (no category filter) for the public catalogue.</summary>
    [HttpGet("public")]
    [AllowAnonymous] // <--- Allows normal users to see the catalogue
    [ProducesResponseType(typeof(IReadOnlyList<ProductBrowseDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> GetAllPublic(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        CancellationToken cancellationToken = default)
    {
        var (items, total) = await _productService.GetAllPublicAsync(page, pageSize, cancellationToken);
        return Ok(new { page, pageSize, totalCount = total, items });
    }

    /// <summary>Uploads an image for a specific product.</summary>
    [HttpPost("{id:int}/upload-image")]
    [Consumes("multipart/form-data")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UploadImage(
        int id,
        [FromForm] UploadImageRequestDto request,
        CancellationToken cancellationToken)
    {
        var imageUrl = await _productService.UploadImageAsync(id, request.File, cancellationToken);
        return Ok(new { Message = "Image uploaded successfully", ImageUrl = imageUrl });
    }
}
