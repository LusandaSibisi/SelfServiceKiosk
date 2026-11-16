using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Interfaces;

public interface ICategoryRepository
{
    Task<(IReadOnlyList<Category> Items, int TotalCount)> GetPagedAsync(
        int page, int pageSize, bool includeInactive, string? search = null, CancellationToken cancellationToken = default);

    Task<Category?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<bool> NameExistsAsync(string name, int? excludeCategoryId, CancellationToken cancellationToken = default);
    Task AddAsync(Category category, CancellationToken cancellationToken = default);
    Task UpdateAsync(Category category, CancellationToken cancellationToken = default);
}
