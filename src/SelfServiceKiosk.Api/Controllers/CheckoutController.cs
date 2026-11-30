using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SelfServiceKiosk.Api.DTOs;
using SelfServiceKiosk.Api.Interfaces;

namespace SelfServiceKiosk.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class CheckoutController : ControllerBase
    {
        private readonly ICheckoutService _checkoutService;

        public CheckoutController(ICheckoutService checkoutService)
        {
            _checkoutService = checkoutService;
        }

        // FIXED: No more defaulting to "1". It checks all possible token claims.
        private int CurrentUserId
        {
            get
            {
                var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
                if (string.IsNullOrEmpty(userIdClaim))
                    userIdClaim = User.FindFirst(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub)?.Value;
                if (string.IsNullOrEmpty(userIdClaim))
                    userIdClaim = User.FindFirst("nameid")?.Value;
                if (string.IsNullOrEmpty(userIdClaim))
                    userIdClaim = User.FindFirst("userId")?.Value;

                if (string.IsNullOrEmpty(userIdClaim))
                    throw new UnauthorizedAccessException("User ID claim missing from token. Please log out and log in again.");

                return int.Parse(userIdClaim);
            }
        }

        [HttpPost("preview")]
        public async Task<IActionResult> Preview([FromBody] CheckoutRequestDto request, CancellationToken cancellationToken)
        {
            try
            {
                var result = await _checkoutService.PreviewCheckoutAsync(CurrentUserId, request, cancellationToken);
                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { Message = ex.Message });
            }
        }

        [HttpPost]
        public async Task<IActionResult> Checkout([FromBody] CheckoutRequestDto request, CancellationToken cancellationToken)
        {
            try
            {
                var result = await _checkoutService.ProcessCheckoutAsync(CurrentUserId, request, cancellationToken);
                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { Message = ex.Message });
            }
        }


        [HttpPost("admin-checkout")]
        [Authorize(Roles = "Admin,SuperUser")]
        public async Task<IActionResult> AdminCheckout([FromBody] AdminCheckoutRequestDto request, CancellationToken cancellationToken)
        {
            try
            {
                var result = await _checkoutService.ProcessAdminCheckoutAsync(request, cancellationToken);
                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                // Returning the raw message ensures it hits the frontend directly
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
