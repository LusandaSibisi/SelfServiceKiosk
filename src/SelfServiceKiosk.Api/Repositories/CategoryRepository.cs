using Microsoft.EntityFrameworkCore;
using SelfServiceKiosk.Api.Data;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Repositories;

public class CategoryRepository : ICategoryRepository
{
    private readonly KioskDbContext _context;

    public CategoryRepository(KioskDbContext context)
    {
        _context = context;
    }

    // FIXED: Added 'string? search = null'
    public async Task<(IReadOnlyList<Category> Items, int TotalCount)> GetPagedAsync(
        int page, int pageSize, bool includeInactive, string? search = null, CancellationToken cancellationToken = default)
    {
        var query = _context.Category.AsNoTracking().AsQueryable();

        if (!includeInactive)
        {
            query = query.Where(c => c.IsActive);
        }

        // NEW: Search filter
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLowerInvariant();
            query = query.Where(c => c.Name.ToLower().Contains(term));
        }

        var totalCount = await query.CountAsync(cancellationToken);

        var items = await query
            .OrderBy(c => c.Name)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return (items, totalCount);
    }

    public async Task<Category?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        return await _context.Category
            .FirstOrDefaultAsync(c => c.CategoryId == id, cancellationToken);
    }

    public async Task<bool> NameExistsAsync(string name, int? excludeCategoryId, CancellationToken cancellationToken = default)
    {
        var normalised = name.Trim().ToLowerInvariant();
        return await _context.Category
            .AnyAsync(c =>
                c.Name.ToLower() == normalised &&
                (excludeCategoryId == null || c.CategoryId != excludeCategoryId),
                cancellationToken);
    }

    public async Task AddAsync(Category category, CancellationToken cancellationToken = default)
    {
        await _context.Category.AddAsync(category, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateAsync(Category category, CancellationToken cancellationToken = default)
    {
        _context.Category.Update(category);
        await _context.SaveChangesAsync(cancellationToken);
    }
}
