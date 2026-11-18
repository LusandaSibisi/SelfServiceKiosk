using SelfServiceKiosk.Api.DTOs.Products;
using Microsoft.AspNetCore.Http;

namespace SelfServiceKiosk.Api.Interfaces;

public interface IProductService
{
    Task<(IReadOnlyList<ProductResponseDto> Items, int TotalCount)> GetPagedAsync(
        int page, int pageSize, int? categoryId, bool? isActive, string? search = null, int? maxStock = null, CancellationToken cancellationToken = default);

    Task<ProductResponseDto> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<ProductResponseDto> CreateAsync(CreateProductRequestDto request, CancellationToken cancellationToken = default);
    Task<ProductResponseDto> UpdateAsync(int id, UpdateProductRequestDto request, CancellationToken cancellationToken = default);
    Task<ProductResponseDto> DeactivateAsync(int id, CancellationToken cancellationToken = default);
    Task<ProductResponseDto> ReactivateAsync(int id, CancellationToken cancellationToken = default);

    Task<(IReadOnlyList<ProductBrowseDto> Items, int TotalCount)> BrowseCategoryAsync(
        int categoryId, int page, int pageSize, CancellationToken cancellationToken = default);

    Task<(IReadOnlyList<ProductBrowseDto> Items, int TotalCount)> GetAllPublicAsync(
        int page, int pageSize, string? search = null, CancellationToken cancellationToken = default);

    Task<string> UploadImageAsync(int productId, IFormFile file, CancellationToken cancellationToken = default);
}
