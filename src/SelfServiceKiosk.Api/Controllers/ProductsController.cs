using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SelfServiceKiosk.Api.DTOs.Products;
using SelfServiceKiosk.Api.Enums;
using SelfServiceKiosk.Api.Interfaces;

namespace SelfServiceKiosk.Api.Controllers;

/// <summary>
/// Admin-only product management. Deletion is soft (IsActive = false) per BR-10.
/// </summary>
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

    /// <summary>Lists products (paginated, filterable by category and availability).</summary>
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


    [HttpGet("category/{categoryId:int}")]
    [AllowAnonymous] // <--- This overrides the Admin-only rule for this specific endpoint
    [ProducesResponseType(typeof(IReadOnlyList<ProductBrowseDto>), StatusCodes.Status200OK)]
    public async Task<IActionResult> BrowseCategory(
        int categoryId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        CancellationToken cancellationToken = default)
    {
        var (items, total) = await _productService.BrowseCategoryAsync(categoryId, page, pageSize, cancellationToken);
        
        return Ok(new 
        { 
            page, 
            pageSize, 
            totalCount = total, 
            items 
        });
    }

    /// <summary>
    /// Uploads an image for a specific product. 
    /// Only Administrators can do this.
    /// </summary>
    [HttpPost("{id:int}/upload-image")]
    [Authorize(Roles = nameof(UserRole.SuperUser))] // <-- Admin only!
    [Consumes("multipart/form-data")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UploadImage(
        int id,
        [FromForm] UploadImageRequestDto request, // <-- This tells the Waiter to expect a file from a Form
        CancellationToken cancellationToken)
    {
        // Call the Chef
        var imageUrl = await _productService.UploadImageAsync(id, request.File, cancellationToken);

        // Return the URL to the user so they can see it
        return Ok(new { Message = "Image uploaded successfully", ImageUrl = imageUrl });
    }
}
