using Microsoft.EntityFrameworkCore;
using SelfServiceKiosk.Api.Data;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Repositories;

public class CartRepository : ICartRepository
{
    private readonly KioskDbContext _context;

    public CartRepository(KioskDbContext context)
    {
        _context = context;
    }

    public async Task<Product?> GetProductByIdAsync(int productId, CancellationToken cancellationToken = default)
    {
        return await _context.Products.FirstOrDefaultAsync(p => p.ProductId == productId, cancellationToken);
    }

    public async Task<Basket?> GetBasketItemAsync(int userId, int productId, CancellationToken cancellationToken = default)
    {
        return await _context.Basket
            .Include(b => b.Product)
            .FirstOrDefaultAsync(b => b.UserId == userId && b.ProductId == productId, cancellationToken);
    }

    public async Task<List<Basket>> GetCartItemsAsync(int userId, CancellationToken cancellationToken = default)
    {
        return await _context.Basket
            .AsNoTracking()
            .Include(b => b.Product)
            .Where(b => b.UserId == userId)
            .ToListAsync(cancellationToken);
    }

    public async Task AddItemAsync(Basket item, CancellationToken cancellationToken = default)
    {
        await _context.Basket.AddAsync(item, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task UpdateItemAsync(Basket item, CancellationToken cancellationToken = default)
    {
        _context.Basket.Update(item);
        await _context.SaveChangesAsync(cancellationToken);
    }

    public async Task RemoveItemAsync(Basket item, CancellationToken cancellationToken = default)
    {
        _context.Basket.Remove(item);
        await _context.SaveChangesAsync(cancellationToken);
    }
}
