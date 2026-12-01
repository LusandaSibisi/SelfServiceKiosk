using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SelfServiceKiosk.Api.DTOs;
using SelfServiceKiosk.Api.Enums;
using SelfServiceKiosk.Api.Interfaces;

namespace SelfServiceKiosk.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class OrderController : ControllerBase
    {
        private readonly IOrderService _orderService;

        public OrderController(IOrderService orderService)
        {
            _orderService = orderService;
        }

        // FIXED: No more falling back to User "1". It strictly reads the token.
        private int CurrentUserId
        {
            get
            {
                // 1. Try the standard ASP.NET Core claim
                var userIdClaim = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;

                // 2. If not found, try the standard JWT "sub" (Subject) claim
                if (string.IsNullOrEmpty(userIdClaim))
                    userIdClaim = User.FindFirst(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub)?.Value;

                // 3. If not found, try "nameid"
                if (string.IsNullOrEmpty(userIdClaim))
                    userIdClaim = User.FindFirst("nameid")?.Value;

                // 4. If STILL not found, try "userId" (in case your AuthService used a custom claim name)
                if (string.IsNullOrEmpty(userIdClaim))
                    userIdClaim = User.FindFirst("userId")?.Value;

                if (string.IsNullOrEmpty(userIdClaim))
                    throw new UnauthorizedAccessException("User ID claim missing from token. Please log out and log in again.");

                return int.Parse(userIdClaim);
            }
        }

        // GET: api/Order/my-orders
        [HttpGet("my-orders")]
        public async Task<IActionResult> GetMyOrders(CancellationToken cancellationToken)
        {
            try
            {
                // This will now ONLY fetch orders for the CurrentUserId from the token
                var orders = await _orderService.GetMyOrdersAsync(CurrentUserId, cancellationToken);
                return Ok(orders);
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { Message = ex.Message });
            }
        }

        // GET: api/Order/all (Admin & SuperUser Only)
        [HttpGet("all")]
        [Authorize(Roles = nameof(UserRole.SuperUser))]
        public async Task<IActionResult> GetAllOrders([FromQuery] int page = 1, [FromQuery] int pageSize = 10, [FromQuery] string? status = null, CancellationToken cancellationToken = default)
        {
            var result = await _orderService.GetAllOrdersAsync(page, pageSize, status, cancellationToken);
            return Ok(result);
        }

        // PATCH: api/Order/5/status (Admin & SuperUser Only)
        [HttpPatch("{id}/status")]
        [Authorize(Roles = nameof(UserRole.SuperUser))]
        public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateOrderStatusDto request, CancellationToken cancellationToken)
        {
            try
            {
                var result = await _orderService.UpdateOrderStatusAsync(id, request.NewStatus, cancellationToken);
                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        // POST: api/Order/5/cancel
        [HttpPost("{id}/cancel")]
        public async Task<IActionResult> CancelMyOrder(int id, CancellationToken cancellationToken)
        {
            try
            {
                var result = await _orderService.CancelOrderAsync(CurrentUserId, id, cancellationToken);
                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new { Message = ex.Message });
            }
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetOrderDetails(int id, CancellationToken cancellationToken)
        {
            try
            {
                var result = await _orderService.GetOrderDetailsAsync(CurrentUserId, id, cancellationToken);
                return Ok(result);
            }
            catch (ArgumentException ex)
            {
                return NotFound(new { Message = ex.Message });
            }
        }
    }
}
