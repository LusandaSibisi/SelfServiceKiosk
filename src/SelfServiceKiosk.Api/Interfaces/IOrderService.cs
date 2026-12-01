using SelfServiceKiosk.Api.DTOs;

namespace SelfServiceKiosk.Api.Interfaces
{
    public interface IOrderService
    {
        Task<List<OrderDto>> GetMyOrdersAsync(int userId, CancellationToken cancellationToken = default);
        Task<PagedResult<OrderDto>> GetAllOrdersAsync(int page, int pageSize, string? statusFilter, CancellationToken cancellationToken = default);
        Task<OrderDto> UpdateOrderStatusAsync(int orderId, string newStatus, CancellationToken cancellationToken = default);
        Task<OrderDto> CancelOrderAsync(int userId, int orderId, CancellationToken cancellationToken = default);
        Task<OrderDetailsDto> GetOrderDetailsAsync(int userId, int orderId, CancellationToken cancellationToken = default);
    }
}

