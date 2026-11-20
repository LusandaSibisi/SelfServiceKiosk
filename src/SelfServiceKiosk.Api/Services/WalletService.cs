using SelfServiceKiosk.Api.DTOs.Wallet;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Services;

public class WalletService : IWalletService
{
    private readonly IWalletRepository _repository;
    private readonly ILogger<WalletService> _logger;

    public WalletService(IWalletRepository repository, ILogger<WalletService> logger)
    {
        _repository = repository;
        _logger = logger;
    }

    public async Task<WalletBalanceDto> GetBalanceAsync(int userId, CancellationToken cancellationToken = default)
    {
        var balance = await _repository.GetBalanceAsync(userId, cancellationToken);
        return new WalletBalanceDto { Balance = balance };
    }

    public async Task<WalletBalanceDto> TopUpAsync(int userId, TopUpRequestDto request, CancellationToken cancellationToken = default)
    {
        // 1. Get the CURRENT balance BEFORE this transaction
        var currentBalance = await _repository.GetBalanceAsync(userId, cancellationToken);

        // 2. Calculate what the new balance WILL BE
        var newBalance = currentBalance + request.Amount;

        // 3. Create the transaction and attach the new balance
        // Inside TopUpAsync:
        var transaction = new Transaction
        {
            UserId = userId, // FIXED: Just use the int directly
            TransactionAmount = request.Amount,
            TransactionType = "Credit",
            Reference = "Wallet Top-up",
            Timestamp = DateTime.UtcNow,
            BalanceAfterTransaction = newBalance
        };

        await _repository.AddTransactionAsync(transaction, cancellationToken);

        _logger.LogInformation(
            "Wallet top-up: UserId={UserId}, Timestamp={Timestamp}, Amount={Amount}, NewBalance={NewBalance}",
            userId, transaction.Timestamp, transaction.TransactionAmount, newBalance);

        return new WalletBalanceDto { Balance = newBalance };
    }

    public async Task<(IReadOnlyList<WalletTransactionDto> Items, int TotalCount)> GetTransactionsAsync(
        int userId, int page, int pageSize, CancellationToken cancellationToken = default)
    {
        if (page < 1) page = 1;
        if (pageSize < 1) pageSize = 10;
        if (pageSize > 50) pageSize = 50;

        var (items, total) = await _repository.GetTransactionsAsync(userId, page, pageSize, cancellationToken);

        var dtos = items.Select(t => new WalletTransactionDto
        {
            TransactionId = t.TransactionId,
            Amount = t.TransactionAmount,
            TransactionType = t.TransactionType,
            Reference = t.Reference,
            Timestamp = t.Timestamp,
            BalanceAfterTransaction = t.BalanceAfterTransaction 
        }).ToList();

        return (dtos, total);
    }
}
