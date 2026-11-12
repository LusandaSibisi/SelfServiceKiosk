using SelfServiceKiosk.Api.DTOs.Products;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Interfaces;

public interface IProductRepository
{
    Task<(IReadOnlyList<Product> Items, int TotalCount)> GetPagedAsync(
        int page, int pageSize, int? categoryId, bool? isActive, CancellationToken cancellationToken = default);

    Task<Product?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task AddAsync(Product product, CancellationToken cancellationToken = default);
    Task UpdateAsync(Product product, CancellationToken cancellationToken = default);

    Task<(IReadOnlyList<ProductBrowseDto> Items, int TotalCount)> GetCatalogueByCategoryAsync(
        int categoryId, int page, int pageSize, CancellationToken cancellationToken = default);

    // Added 'string? search = null' to match the repository
    Task<(IReadOnlyList<ProductBrowseDto> Items, int TotalCount)> GetAllPublicAsync(
        int page, int pageSize, string? search = null, CancellationToken cancellationToken = default);
}
