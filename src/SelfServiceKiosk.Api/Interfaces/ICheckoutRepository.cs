using Microsoft.EntityFrameworkCore.Storage;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Interfaces
{
    public interface ICheckoutRepository
    {
        Task<User?> GetUserByIdAsync(int userId, CancellationToken cancellationToken = default);
        Task<decimal> GetWalletBalanceAsync(int userId, CancellationToken cancellationToken = default); // ADDED
        Task<List<Basket>> GetCartItemsForCheckoutAsync(int userId, CancellationToken cancellationToken = default);
        Task<IDbContextTransaction> BeginTransactionAsync(CancellationToken cancellationToken = default);
        void AddOrder(Order order);
        void AddTransaction(Transaction transaction);
        void RemoveCartItems(IEnumerable<Basket> cartItems);
        Task SaveChangesAsync(CancellationToken cancellationToken = default);

        Task<List<Product>> GetProductsByIdsAsync(List<int> productIds, CancellationToken cancellationToken = default);
    }
}
