using System.Globalization;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SelfServiceKiosk.Api.Constants;
using SelfServiceKiosk.Api.DTOs.Cart;
using SelfServiceKiosk.Api.Interfaces;

namespace SelfServiceKiosk.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize] 
public class CartController : ControllerBase
{
    private readonly ICartService _cartService;

    public CartController(ICartService cartService)
    {
        _cartService = cartService;
    }

    [HttpGet] // Viewing items in cart
    public async Task<ActionResult<CartResponseDto>> GetCart(CancellationToken cancellationToken)
    {
        var userId = GetUserIdFromToken();
        return Ok(await _cartService.GetCartAsync(userId, cancellationToken));
    }

    [HttpPost("add")]  // Adding item to cart
    public async Task<ActionResult<CartResponseDto>> AddToCart(
        [FromBody] AddToCartRequestDto request, CancellationToken cancellationToken)
    {
        var userId = GetUserIdFromToken();
        try
        {
            var cart = await _cartService.AddToCartAsync(userId, request, cancellationToken);
            return Ok(cart);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new ProblemDetails { Title = ex.Message, Status = 400 });
        }
    }

    [HttpPost("remove")]  // Removing item from cart
    public async Task<ActionResult<CartResponseDto>> RemoveFromCart(
        [FromBody] RemoveFromCartRequestDto request, CancellationToken cancellationToken)
    {
        var userId = GetUserIdFromToken();
        try
        {
            var cart = await _cartService.RemoveFromCartAsync(userId, request, cancellationToken);
            return Ok(cart);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new ProblemDetails { Title = ex.Message, Status = 400 });
        }
    }

    private int GetUserIdFromToken()
    {
        var claim = User.FindFirstValue(KioskClaimTypes.UserId)
                    ?? throw new InvalidOperationException("Token missing user ID.");
        return int.Parse(claim, CultureInfo.InvariantCulture);
    }

    [HttpGet("admin/{userId}")]
    [Authorize(Roles = "SuperUser")]
    public async Task<IActionResult> GetUserCartForAdmin(int userId, CancellationToken cancellationToken)
    {
        var cart = await _cartService.GetCartAsync(userId, cancellationToken);
        return Ok(cart);
    }
}
