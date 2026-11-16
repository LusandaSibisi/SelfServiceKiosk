using SelfServiceKiosk.Api.DTOs.Categories;

namespace SelfServiceKiosk.Api.Interfaces;

public interface ICategoryService
{
    Task<(IReadOnlyList<CategoryResponseDto> Items, int TotalCount)> GetPagedAsync(
        int page, int pageSize, bool includeInactive, string? search = null, CancellationToken cancellationToken = default);

    Task<CategoryResponseDto> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<CategoryResponseDto> CreateAsync(CreateCategoryRequestDto request, CancellationToken cancellationToken = default);
    Task<CategoryResponseDto> UpdateAsync(int id, UpdateCategoryRequestDto request, CancellationToken cancellationToken = default);
    Task<CategoryResponseDto> DeactivateAsync(int id, CancellationToken cancellationToken = default);
    Task<CategoryResponseDto> ReactivateAsync(int id, CancellationToken cancellationToken = default);
}
