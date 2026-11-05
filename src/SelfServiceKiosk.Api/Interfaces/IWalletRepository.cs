using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Interfaces;

public interface IWalletRepository
{
    Task AddTransactionAsync(Transaction transaction, CancellationToken cancellationToken = default);
    Task<decimal> GetBalanceAsync(int userId, CancellationToken cancellationToken = default);
    Task<(IReadOnlyList<Transaction> Items, int TotalCount)> GetTransactionsAsync(
        int userId, int page, int pageSize, CancellationToken cancellationToken = default);
}
