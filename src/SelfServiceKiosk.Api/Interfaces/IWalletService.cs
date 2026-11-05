using SelfServiceKiosk.Api.DTOs.Wallet;

namespace SelfServiceKiosk.Api.Interfaces;

public interface IWalletService
{
    Task<WalletBalanceDto> GetBalanceAsync(int userId, CancellationToken cancellationToken = default);
    Task<WalletBalanceDto> TopUpAsync(int userId, TopUpRequestDto request, CancellationToken cancellationToken = default);
    Task<(IReadOnlyList<WalletTransactionDto> Items, int TotalCount)> GetTransactionsAsync(
        int userId, int page, int pageSize, CancellationToken cancellationToken = default);
}
