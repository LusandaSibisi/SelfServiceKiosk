using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Interfaces;

public interface IStockPurchaseRepository
{
    Task<(IReadOnlyList<StockPurchase> Items, int TotalCount)> GetPagedAsync(
        int page, int pageSize, int? productId, DateTime? fromDate, DateTime? toDate, CancellationToken cancellationToken = default);

    Task<StockPurchase?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<Product?> GetProductByIdAsync(int productId, CancellationToken cancellationToken = default);
    Task AddAsync(StockPurchase purchase, CancellationToken cancellationToken = default);
    Task UpdateProductAsync(Product product, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<Product>> GetLowStockProductsAsync(int threshold, CancellationToken cancellationToken = default);

    // The single transaction save
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
