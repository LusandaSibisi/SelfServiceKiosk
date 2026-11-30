using SelfServiceKiosk.Api.DTOs;

namespace SelfServiceKiosk.Api.Interfaces
{
    public interface ICheckoutService
    {
        Task<CheckoutResponseDto> PreviewCheckoutAsync(int userId, CheckoutRequestDto request, CancellationToken cancellationToken = default);
        Task<CheckoutResponseDto> ProcessCheckoutAsync(int userId, CheckoutRequestDto request, CancellationToken cancellationToken = default);
        Task<CheckoutResponseDto> ProcessAdminCheckoutAsync(AdminCheckoutRequestDto request, CancellationToken cancellationToken = default);
    }
}
