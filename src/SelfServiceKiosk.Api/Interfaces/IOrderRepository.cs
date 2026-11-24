using Microsoft.EntityFrameworkCore.Storage;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Interfaces
{
    public interface IOrderRepository
    {
        Task<Order?> GetOrderByIdAsync(int orderId, CancellationToken cancellationToken = default);
        Task<List<Order>> GetUserOrdersAsync(int userId, CancellationToken cancellationToken = default);
        Task<(List<Order> Orders, int TotalCount)> GetAllOrdersAsync(int page, int pageSize, string? statusFilter, CancellationToken cancellationToken = default);
        Task<IDbContextTransaction> BeginTransactionAsync(CancellationToken cancellationToken = default);
        void AddTransaction(Transaction transaction);
        Task SaveChangesAsync(CancellationToken cancellationToken = default);
    }
}
