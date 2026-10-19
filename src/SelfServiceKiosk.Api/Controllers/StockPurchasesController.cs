using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SelfServiceKiosk.Api.DTOs.Products;
using SelfServiceKiosk.Api.DTOs.StockPurchases;
using SelfServiceKiosk.Api.Enums;
using SelfServiceKiosk.Api.Interfaces;

namespace SelfServiceKiosk.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = nameof(UserRole.SuperUser))]
public class StockPurchasesController : ControllerBase
{
    private readonly IStockPurchaseService _service;

    public StockPurchasesController(IStockPurchaseService service)
    {
        _service = service;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1, [FromQuery] int pageSize = 10,
        [FromQuery] int? productId = null, [FromQuery] DateTime? fromDate = null, [FromQuery] DateTime? toDate = null,
        CancellationToken cancellationToken = default)
    {
        var (items, total) = await _service.GetPagedAsync(page, pageSize, productId, fromDate, toDate, cancellationToken);
        return Ok(new { page, pageSize, totalCount = total, items });
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<StockPurchaseResponseDto>> GetById(int id, CancellationToken cancellationToken)
        => Ok(await _service.GetByIdAsync(id, cancellationToken));

    [HttpPost]
    public async Task<ActionResult<StockPurchaseResponseDto>> Create(
        [FromBody] CreateStockPurchaseRequestDto request, CancellationToken cancellationToken)
    {
        try
        {
            var created = await _service.CreateAsync(request, cancellationToken);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new ProblemDetails { Title = ex.Message, Status = 400 });
        }
    }

    [HttpPost("{originalId:int}/correction")]
    public async Task<ActionResult<StockPurchaseResponseDto>> CreateCorrection(
        int originalId, [FromBody] CreateStockCorrectionRequestDto request, CancellationToken cancellationToken)
    {
        try
        {
            var created = await _service.CreateCorrectionAsync(originalId, request, cancellationToken);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new ProblemDetails { Title = ex.Message, Status = 400 });
        }
    }

    [HttpGet("low-stock")]
    public async Task<ActionResult<IReadOnlyList<ProductResponseDto>>> GetLowStock(
        [FromQuery] int threshold = 5, CancellationToken cancellationToken = default)
    {
        return Ok(await _service.GetLowStockAsync(threshold, cancellationToken));
    }
}
