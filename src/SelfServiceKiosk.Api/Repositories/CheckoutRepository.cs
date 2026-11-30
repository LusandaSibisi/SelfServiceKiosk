using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using SelfServiceKiosk.Api.Data;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Repositories
{
    public class CheckoutRepository : ICheckoutRepository
    {
        private readonly KioskDbContext _context;

        public CheckoutRepository(KioskDbContext context)
        {
            _context = context;
        }

        public async Task<User?> GetUserByIdAsync(int userId, CancellationToken cancellationToken = default)
        {
            return await _context.Users.FindAsync(new object[] { userId }, cancellationToken);
        }

        // ADDED: Calculate balance dynamically just like your WalletRepository does
        public async Task<decimal> GetWalletBalanceAsync(int userId, CancellationToken cancellationToken = default)
        {
            var credits = await _context.Transaction
                .Where(t => t.UserId == userId && t.TransactionType == "Credit") // Removed .ToString()
                .SumAsync(t => t.TransactionAmount, cancellationToken);

            var debits = await _context.Transaction
                .Where(t => t.UserId == userId && t.TransactionType == "Debit") // Removed .ToString()
                .SumAsync(t => t.TransactionAmount, cancellationToken);

            return credits - debits;
        }

        public async Task<List<Basket>> GetCartItemsForCheckoutAsync(int userId, CancellationToken cancellationToken = default)
        {
            return await _context.Basket
                .Include(b => b.Product)
                .Where(b => b.UserId == userId)
                .ToListAsync(cancellationToken);
        }

        public async Task<IDbContextTransaction> BeginTransactionAsync(CancellationToken cancellationToken = default)
        {
            return await _context.Database.BeginTransactionAsync(cancellationToken);
        }

        public void AddOrder(Order order) => _context.Order.Add(order);
        public void AddTransaction(Transaction transaction) => _context.Transaction.Add(transaction);
        public void RemoveCartItems(IEnumerable<Basket> cartItems) => _context.Basket.RemoveRange(cartItems);
        public async Task SaveChangesAsync(CancellationToken cancellationToken = default) => await _context.SaveChangesAsync(cancellationToken);

        // ADD THIS METHOD:
        public async Task<List<Product>> GetProductsByIdsAsync(List<int> productIds, CancellationToken cancellationToken = default)
        {
            return await _context.Products
                .Where(p => productIds.Contains(p.ProductId))
                .ToListAsync(cancellationToken);
        }
    }
}
