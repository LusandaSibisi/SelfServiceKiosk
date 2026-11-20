using Microsoft.EntityFrameworkCore;
using SelfServiceKiosk.Api.Data;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Repositories;

public class WalletRepository : IWalletRepository
{
    private readonly KioskDbContext _context;

    public WalletRepository(KioskDbContext context)
    {
        _context = context;
    }

    public async Task AddTransactionAsync(Transaction transaction, CancellationToken cancellationToken = default)
    {
        await _context.Transaction.AddAsync(transaction, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task<decimal> GetBalanceAsync(int userId, CancellationToken cancellationToken = default)
    {
        // FIXED: Removed userIdString conversion
        var credits = await _context.Transaction
            .Where(t => t.UserId == userId && t.TransactionType == "Credit")
            .SumAsync(t => t.TransactionAmount, cancellationToken);

        var debits = await _context.Transaction
            .Where(t => t.UserId == userId && t.TransactionType == "Debit")
            .SumAsync(t => t.TransactionAmount, cancellationToken);

        return credits - debits;
    }

    public async Task<(IReadOnlyList<Transaction> Items, int TotalCount)> GetTransactionsAsync(
        int userId, int page, int pageSize, CancellationToken cancellationToken = default)
    {
        // FIXED: Removed userIdString conversion
        var query = _context.Transaction
            .AsNoTracking()
            .Where(t => t.UserId == userId)
            .OrderByDescending(t => t.Timestamp);

        var totalCount = await query.CountAsync(cancellationToken);

        var items = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return (items, totalCount);
    }
}
