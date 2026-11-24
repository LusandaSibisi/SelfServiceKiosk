using Microsoft.EntityFrameworkCore;
using SelfServiceKiosk.Api.Data;
using SelfServiceKiosk.Api.DTOs.Products;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Repositories;

public class ProductRepository : IProductRepository
{
    private readonly KioskDbContext _context;

    public ProductRepository(KioskDbContext context)
    {
        _context = context;
    }

    public async Task<(IReadOnlyList<Product> Items, int TotalCount)> GetPagedAsync(
        int page, int pageSize, int? categoryId, bool? isActive, string? search = null, int? maxStock = null, CancellationToken cancellationToken = default)
    {
        var query = _context.Products
            .AsNoTracking()
            .Include(p => p.Category)
            .Where(p => p.Category != null && p.Category.IsActive)
            .AsQueryable();

        if (categoryId.HasValue)
            query = query.Where(p => p.CategoryId == categoryId.Value);

        if (isActive.HasValue)
            query = query.Where(p => p.IsActive == isActive.Value);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLowerInvariant();
            query = query.Where(p => p.Name.ToLower().Contains(term) ||
                (p.Category != null && p.Category.Name.ToLower().Contains(term)));
        }

        // NEW: Filter by max stock
        if (maxStock.HasValue)
        {
            query = query.Where(p => p.StockQuantity <= maxStock.Value);
        }

        var totalCount = await query.CountAsync(cancellationToken);
        var items = await query
            .OrderBy(p => p.Name)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return (items, totalCount);
    }

    public async Task<Product?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        return await _context.Products
            .Include(p => p.Category)
            .FirstOrDefaultAsync(p => p.ProductId == id, cancellationToken);
    }

    public async Task AddAsync(Product product, CancellationToken cancellationToken = default)
    {
        await _context.Products.AddAsync(product, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateAsync(Product product, CancellationToken cancellationToken = default)
    {
        _context.Products.Update(product);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task<(IReadOnlyList<ProductBrowseDto> Items, int TotalCount)> GetCatalogueByCategoryAsync(
        int categoryId, int page, int pageSize, CancellationToken cancellationToken = default)
    {
        var query = _context.Products
    .AsNoTracking()
    .Where(p =>
        p.CategoryId == categoryId &&
        p.Category != null &&
        p.Category.IsActive &&
        p.IsActive &&
        p.StockQuantity > 0);

        var totalCount = await query.CountAsync(cancellationToken);

        var items = await query
            .OrderBy(p => p.Name)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(p => new ProductBrowseDto
            {
                ProductId = p.ProductId,
                Name = p.Name,
                Description = p.Description ?? string.Empty,
                Price = p.Price,
                ProductImage = p.ProductImage ?? string.Empty,
                InStock = p.StockQuantity > 0,
                StockQuantity = p.StockQuantity
            })
            .ToListAsync(cancellationToken);

        return (items, totalCount);
    }

    public async Task<(IReadOnlyList<ProductBrowseDto> Items, int TotalCount)> GetAllPublicAsync(
    int page, int pageSize, string? search = null, CancellationToken cancellationToken = default)
    {
        // FIXED: Added '&& p.StockQuantity > 0' to hide out-of-stock items
        var query = _context.Products
    .AsNoTracking()
    .Where(p =>
        p.IsActive &&
        p.StockQuantity > 0 &&
        p.Category != null &&
        p.Category.IsActive);

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim().ToLowerInvariant();
            query = query.Where(p => p.Name.ToLower().Contains(term) || (p.Description != null && p.Description.ToLower().Contains(term)));
        }

        var totalCount = await query.CountAsync(cancellationToken);

        var items = await query
            .OrderBy(p => p.Name)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(p => new ProductBrowseDto
            {
                ProductId = p.ProductId,
                Name = p.Name,
                Description = p.Description ?? string.Empty,
                Price = p.Price,
                ProductImage = p.ProductImage ?? string.Empty,
                InStock = p.StockQuantity > 0,
                StockQuantity = p.StockQuantity
            })
            .ToListAsync(cancellationToken);

        return (items, totalCount);
    }
}
