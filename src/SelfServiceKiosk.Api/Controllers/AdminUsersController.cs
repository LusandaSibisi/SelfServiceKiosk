using System.Globalization;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SelfServiceKiosk.Api.Constants;
using SelfServiceKiosk.Api.DTOs.AdminUsers;
using SelfServiceKiosk.Api.Enums;
using SelfServiceKiosk.Api.Exceptions;
using SelfServiceKiosk.Api.Interfaces;

namespace SelfServiceKiosk.Api.Controllers;

[ApiController]
[Route("api/admin/users")]
[Authorize(Roles = nameof(UserRole.SuperUser))] // Admin Only
public class AdminUsersController : ControllerBase
{
    private readonly IAdminUserService _adminUserService;

    public AdminUsersController(IAdminUserService adminUserService)
    {
        _adminUserService = adminUserService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] string? search = null,
        CancellationToken cancellationToken = default)
    {
        var (items, total) = await _adminUserService.GetUsersAsync(page, pageSize, search, cancellationToken);
        return Ok(new { page, pageSize, totalCount = total, items });
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<AdminUserResponseDto>> GetById(int id, CancellationToken cancellationToken)
        => Ok(await _adminUserService.GetUserByIdAsync(id, cancellationToken));

    [HttpPost("{id:int}/deactivate")]
    public async Task<ActionResult<AdminUserResponseDto>> Deactivate(int id, CancellationToken cancellationToken)
    {
        var currentAdminId = GetCurrentUserId();
        try
        {
            var user = await _adminUserService.DeactivateUserAsync(id, currentAdminId, cancellationToken);
            return Ok(user);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new ProblemDetails { Title = ex.Message, Status = 400 });
        }
    }

    [HttpPost("{id:int}/reactivate")]
    public async Task<ActionResult<AdminUserResponseDto>> Reactivate(int id, CancellationToken cancellationToken)
        => Ok(await _adminUserService.ReactivateUserAsync(id, cancellationToken));

    [HttpPost("create-admin")]
    public async Task<ActionResult<AdminUserResponseDto>> CreateAdmin(
        [FromBody] CreateAdminRequestDto request, CancellationToken cancellationToken)
    {
        try
        {
            var created = await _adminUserService.CreateAdminAsync(request, cancellationToken);
            return CreatedAtAction(nameof(GetById), new { id = created.UserId }, created);
        }
        catch (Exception ex) when (ex is EmailAlreadyExistsException || ex is ArgumentException)
        {
            return BadRequest(new ProblemDetails { Title = ex.Message, Status = 400 });
        }
    }

    private int GetCurrentUserId()
    {
        // Changed to check both claim types, just like the other controllers
        var claim = User.FindFirstValue(KioskClaimTypes.UserId)
                    ?? User.FindFirstValue(ClaimTypes.NameIdentifier)
                    ?? throw new InvalidOperationException("Token missing user id.");
        return int.Parse(claim, CultureInfo.InvariantCulture);
    }
}
