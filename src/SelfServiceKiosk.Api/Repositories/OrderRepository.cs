using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using SelfServiceKiosk.Api.Data;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Repositories
{
    public class OrderRepository : IOrderRepository
    {
        private readonly KioskDbContext _context;

        public OrderRepository(KioskDbContext context)
        {
            _context = context;
        }

        public async Task<Order?> GetOrderByIdAsync(int orderId, CancellationToken cancellationToken = default)
        {
            return await _context.Order
                .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product) // Needed for returning stock on cancel
                .FirstOrDefaultAsync(o => o.OrderId == orderId, cancellationToken);
        }

        public async Task<List<Order>> GetUserOrdersAsync(int userId, CancellationToken cancellationToken = default)
        {
            return await _context.Order
                .AsNoTracking()
                .Where(o => o.UserId == userId) 
                .OrderByDescending(o => o.OrderDateUtc)
                .ToListAsync(cancellationToken);
        }

        public async Task<(List<Order> Orders, int TotalCount)> GetAllOrdersAsync(int page, int pageSize, string? statusFilter, CancellationToken cancellationToken = default)
        {
            var query = _context.Order.AsNoTracking().AsQueryable();

            if (!string.IsNullOrWhiteSpace(statusFilter))
                query = query.Where(o => o.Status == statusFilter);

            var totalCount = await query.CountAsync(cancellationToken);
            var orders = await query
                .OrderByDescending(o => o.OrderDateUtc)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync(cancellationToken);

            return (orders, totalCount);
        }

        public async Task<IDbContextTransaction> BeginTransactionAsync(CancellationToken cancellationToken = default)
        {
            return await _context.Database.BeginTransactionAsync(cancellationToken);
        }

        public void AddTransaction(Transaction transaction)
        {
            _context.Transaction.Add(transaction);
        }

        public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            await _context.SaveChangesAsync(cancellationToken);
        }
    }
}
