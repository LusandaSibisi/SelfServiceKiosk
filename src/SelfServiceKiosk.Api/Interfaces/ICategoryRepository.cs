using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Interfaces;

public interface ICategoryRepository
{
    /// <summary>Returns a page of categories. Set includeInactive=true to include soft-deleted rows.</summary>
    Task<(IReadOnlyList<Category> Items, int TotalCount)> GetPagedAsync(
        int page, int pageSize, bool includeInactive, CancellationToken cancellationToken = default);

    Task<Category?> GetByIdAsync(int id, CancellationToken cancellationToken = default);

    /// <summary>Checks whether a category with this name exists (case-insensitive). Excludes the given id (for updates).</summary>
    Task<bool> NameExistsAsync(string name, int? excludeCategoryId, CancellationToken cancellationToken = default);

    Task AddAsync(Category category, CancellationToken cancellationToken = default);
    Task UpdateAsync(Category category, CancellationToken cancellationToken = default);
}
