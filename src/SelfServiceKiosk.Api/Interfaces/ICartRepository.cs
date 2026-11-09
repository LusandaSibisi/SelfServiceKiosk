using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Interfaces;

public interface ICartRepository
{
    Task<Product?> GetProductByIdAsync(int productId, CancellationToken cancellationToken = default);
    Task<Basket?> GetBasketItemAsync(int userId, int productId, CancellationToken cancellationToken = default);
    Task<List<Basket>> GetCartItemsAsync(int userId, CancellationToken cancellationToken = default);
    Task AddItemAsync(Basket item, CancellationToken cancellationToken = default);
    Task UpdateItemAsync(Basket item, CancellationToken cancellationToken = default);
    Task RemoveItemAsync(Basket item, CancellationToken cancellationToken = default);
}
