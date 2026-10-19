using Microsoft.EntityFrameworkCore;
using SelfServiceKiosk.Api.Data;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Repositories;

public class StockPurchaseRepository : IStockPurchaseRepository
{
    private readonly KioskDbContext _context;

    public StockPurchaseRepository(KioskDbContext context)
    {
        _context = context;
    }

    public async Task<(IReadOnlyList<StockPurchase> Items, int TotalCount)> GetPagedAsync(
        int page, int pageSize, int? productId, DateTime? fromDate, DateTime? toDate, CancellationToken cancellationToken = default)
    {
        var query = _context.StockPurchases.AsNoTracking().Include(p => p.Product).AsQueryable();

        if (productId.HasValue) query = query.Where(p => p.ProductId == productId.Value);
        if (fromDate.HasValue) query = query.Where(p => p.PurchaseDateUtc >= fromDate.Value);
        if (toDate.HasValue) query = query.Where(p => p.PurchaseDateUtc <= toDate.Value);

        var totalCount = await query.CountAsync(cancellationToken);
        var items = await query.OrderByDescending(p => p.PurchaseDateUtc)
            .Skip((page - 1) * pageSize).Take(pageSize).ToListAsync(cancellationToken);

        return (items, totalCount);
    }

    public async Task<StockPurchase?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
        => await _context.StockPurchases.Include(p => p.Product).FirstOrDefaultAsync(p => p.Id == id, cancellationToken);

    public async Task<Product?> GetProductByIdAsync(int productId, CancellationToken cancellationToken = default)
        => await _context.Products.FirstOrDefaultAsync(p => p.ProductId == productId, cancellationToken);

    public async Task AddAsync(StockPurchase purchase, CancellationToken cancellationToken = default)
        => await _context.StockPurchases.AddAsync(purchase, cancellationToken);

    public Task UpdateProductAsync(Product product, CancellationToken cancellationToken = default)
    {
        _context.Products.Update(product);
        return Task.CompletedTask;
    }

    public async Task<IReadOnlyList<Product>> GetLowStockProductsAsync(int threshold, CancellationToken cancellationToken = default)
    {
        return await _context.Products.AsNoTracking()
            .Where(p => p.IsActive && p.StockQuantity <= threshold)
            .OrderBy(p => p.StockQuantity)
            .ToListAsync(cancellationToken);
    }

    public async Task SaveChangesAsync(CancellationToken cancellationToken = default)
        => await _context.SaveChangesAsync(cancellationToken);
}
