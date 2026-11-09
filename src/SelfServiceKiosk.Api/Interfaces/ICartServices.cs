using SelfServiceKiosk.Api.DTOs.Cart;

namespace SelfServiceKiosk.Api.Interfaces;

public interface ICartService
{
    Task<CartResponseDto> GetCartAsync(int userId, CancellationToken cancellationToken = default);
    Task<CartResponseDto> AddToCartAsync(int userId, AddToCartRequestDto request, CancellationToken cancellationToken = default);
    Task<CartResponseDto> RemoveFromCartAsync(int userId, RemoveFromCartRequestDto request, CancellationToken cancellationToken = default);
}
