using System.Globalization;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SelfServiceKiosk.Api.Constants;
using SelfServiceKiosk.Api.DTOs.Wallet;
using SelfServiceKiosk.Api.Interfaces;

namespace SelfServiceKiosk.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class WalletController : ControllerBase
{
    private readonly IWalletService _walletService;

    public WalletController(IWalletService walletService)
    {
        _walletService = walletService;
    }

    [HttpGet("balance")]
    public async Task<ActionResult<WalletBalanceDto>> GetBalance(CancellationToken cancellationToken)
    {
        var userId = GetUserIdFromToken();
        var balance = await _walletService.GetBalanceAsync(userId, cancellationToken);
        return Ok(balance);
    }

    [HttpPost("topup")]
    public async Task<ActionResult<WalletBalanceDto>> TopUp(
        [FromBody] TopUpRequestDto request, CancellationToken cancellationToken)
    {
        var userId = GetUserIdFromToken();
        var newBalance = await _walletService.TopUpAsync(userId, request, cancellationToken);
        return Ok(newBalance);
    }

    [HttpGet("transactions")]
    public async Task<IActionResult> GetTransactions(
        [FromQuery] int page = 1, [FromQuery] int pageSize = 10, CancellationToken cancellationToken = default)
    {
        var userId = GetUserIdFromToken();
        var (items, total) = await _walletService.GetTransactionsAsync(userId, page, pageSize, cancellationToken);
        return Ok(new { page, pageSize, totalCount = total, items });
    }

    private int GetUserIdFromToken()
    {
        var claim = User.FindFirstValue(KioskClaimTypes.UserId)
                    ?? throw new InvalidOperationException("Token missing user ID.");
        return int.Parse(claim, CultureInfo.InvariantCulture);
    }
}
