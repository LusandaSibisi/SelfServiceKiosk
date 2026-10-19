using SelfServiceKiosk.Api.DTOs.Products;
using SelfServiceKiosk.Api.DTOs.StockPurchases;

namespace SelfServiceKiosk.Api.Interfaces;

public interface IStockPurchaseService
{
    Task<(IReadOnlyList<StockPurchaseResponseDto> Items, int TotalCount)> GetPagedAsync(
        int page, int pageSize, int? productId, DateTime? fromDate, DateTime? toDate, CancellationToken cancellationToken = default);

    Task<StockPurchaseResponseDto> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<StockPurchaseResponseDto> CreateAsync(CreateStockPurchaseRequestDto request, CancellationToken cancellationToken = default);
    Task<StockPurchaseResponseDto> CreateCorrectionAsync(int originalId, CreateStockCorrectionRequestDto request, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<ProductResponseDto>> GetLowStockAsync(int threshold = 5, CancellationToken cancellationToken = default);
}
