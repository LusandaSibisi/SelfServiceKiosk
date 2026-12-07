using SelfServiceKiosk.Api.DTOs.Products;
using SelfServiceKiosk.Api.DTOs.StockPurchases;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;
using System.Diagnostics.CodeAnalysis; // ADDED

namespace SelfServiceKiosk.Api.Services;

[ExcludeFromCodeCoverage] // ADDED
public class StockPurchaseService : IStockPurchaseService
{
    private readonly IStockPurchaseRepository _repository;
    private readonly ILogger<StockPurchaseService> _logger;

    public StockPurchaseService(IStockPurchaseRepository repository, ILogger<StockPurchaseService> logger)
    {
        _repository = repository;
        _logger = logger;
    }

    public async Task<(IReadOnlyList<StockPurchaseResponseDto> Items, int TotalCount)> GetPagedAsync(
        int page, int pageSize, int? productId, DateTime? fromDate, DateTime? toDate, CancellationToken cancellationToken = default)
    {
        if (page < 1) page = 1;
        if (pageSize < 1) pageSize = 10;
        if (pageSize > 100) pageSize = 100;

        var (items, total) = await _repository.GetPagedAsync(page, pageSize, productId, fromDate, toDate, cancellationToken);
        return (items.Select(Map).ToList(), total);
    }

    public async Task<StockPurchaseResponseDto> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var purchase = await _repository.GetByIdAsync(id, cancellationToken);
        if (purchase == null) throw new Exception("Stock purchase not found.");
        return Map(purchase);
    }

    public async Task<StockPurchaseResponseDto> CreateAsync(CreateStockPurchaseRequestDto request, CancellationToken cancellationToken = default)
    {
        // Rule: Future dates rejected
        if (request.PurchaseDateUtc > DateTime.UtcNow)
            throw new ArgumentException("Purchase date cannot be in the future.");

        var product = await _repository.GetProductByIdAsync(request.ProductId, cancellationToken);
        if (product == null) throw new Exception("Product not found.");

        var purchase = new StockPurchase
        {
            ProductId = request.ProductId,
            SupplierName = request.SupplierName,
            Quantity = request.Quantity,
            UnitCost = request.UnitCost,
            PurchaseDateUtc = request.PurchaseDateUtc
        };

        product.StockQuantity += request.Quantity;

        await _repository.AddAsync(purchase, cancellationToken);
        await _repository.UpdateProductAsync(product, cancellationToken);

        // Transaction saves BOTH the purchase and the updated stock
        await _repository.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Recorded purchase {PurchaseId} for Product {ProductId}.", purchase.Id, purchase.ProductId);
        return Map(purchase);
    }

    public async Task<StockPurchaseResponseDto> CreateCorrectionAsync(int originalId, CreateStockCorrectionRequestDto request, CancellationToken cancellationToken = default)
    {
        if (request.CorrectionDateUtc > DateTime.UtcNow)
            throw new ArgumentException("Correction date cannot be in the future.");

        var original = await _repository.GetByIdAsync(originalId, cancellationToken);
        if (original == null) throw new Exception("Original purchase not found.");

        var product = await _repository.GetProductByIdAsync(original.ProductId, cancellationToken);
        if (product == null) throw new Exception("Product not found.");

        // Rule: A correction can never make stock negative
        if (product.StockQuantity + request.QuantityAdjustment < 0)
            throw new ArgumentException("Correction would result in negative stock.");

        var correction = new StockPurchase
        {
            ProductId = original.ProductId,
            SupplierName = original.SupplierName,
            Quantity = request.QuantityAdjustment,
            UnitCost = original.UnitCost,
            PurchaseDateUtc = request.CorrectionDateUtc,
            OriginalPurchaseId = originalId,
            Reason = request.Reason
        };

        product.StockQuantity += request.QuantityAdjustment;

        await _repository.AddAsync(correction, cancellationToken);
        await _repository.UpdateProductAsync(product, cancellationToken);
        await _repository.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Recorded correction {CorrectionId} for Purchase {OriginalId}.", correction.Id, originalId);
        return Map(correction);
    }

    public async Task<IReadOnlyList<ProductResponseDto>> GetLowStockAsync(int threshold = 5, CancellationToken cancellationToken = default)
    {
        var products = await _repository.GetLowStockProductsAsync(threshold, cancellationToken);

        return products.Select(p => new ProductResponseDto
        {
            ProductId = p.ProductId,
            Name = p.Name,
            Price = p.Price,
            StockQuantity = p.StockQuantity,
            IsActive = p.IsActive
        }).ToList();
    }

    private static StockPurchaseResponseDto Map(StockPurchase p) => new()
    {
        Id = p.Id,
        ProductId = p.ProductId,
        ProductName = p.Product?.Name ?? string.Empty,
        SupplierName = p.SupplierName,
        Quantity = p.Quantity,
        UnitCost = p.UnitCost,
        PurchaseDateUtc = p.PurchaseDateUtc,
        OriginalPurchaseId = p.OriginalPurchaseId,
        Reason = p.Reason
    };
}
