using SelfServiceKiosk.Api.DTOs.Cart;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;

namespace SelfServiceKiosk.Api.Services;

public class CartService : ICartService
{
    private readonly ICartRepository _repository;

    public CartService(ICartRepository repository)
    {
        _repository = repository;
    }

    public async Task<CartResponseDto> GetCartAsync(int userId, CancellationToken cancellationToken = default)
    {
        // THE FIX: Added ?? new List<Basket>() to prevent null reference exceptions
        var items = await _repository.GetCartItemsAsync(userId, cancellationToken) ?? new List<Basket>();

        var response = new CartResponseDto();

        foreach (var item in items)
        {
            var subtotal = item.Product.Price * item.Quantity;
            response.Items.Add(new CartItemDto
            {
                ProductId = item.ProductId,
                ProductName = item.Product.Name,
                ProductImage = item.Product.ProductImage ?? string.Empty,
                Price = item.Product.Price,
                Quantity = item.Quantity,
                Subtotal = subtotal
            });
            response.Total += subtotal;
        }

        return response;
    }

    public async Task<CartResponseDto> AddToCartAsync(int userId, AddToCartRequestDto request, CancellationToken cancellationToken = default)
    {
        var product = await _repository.GetProductByIdAsync(request.ProductId, cancellationToken)
            ?? throw new ArgumentException("Product not found.");

        if (!product.IsActive)
            throw new ArgumentException("This product is currently unavailable.");

        var existingItem = await _repository.GetBasketItemAsync(userId, request.ProductId, cancellationToken);
        int newQuantity = request.Quantity + (existingItem?.Quantity ?? 0);

        if (newQuantity > product.StockQuantity)
            throw new ArgumentException($"Cannot add {request.Quantity} more. Only {product.StockQuantity - (existingItem?.Quantity ?? 0)} left in stock.");

        if (existingItem != null)
        {
            // Increase quantity (no duplicates)
            existingItem.Quantity = newQuantity;
            existingItem.Amount = existingItem.Quantity * product.Price;
            await _repository.UpdateItemAsync(existingItem, cancellationToken);
        }
        else
        {
            // Create new row
            var newItem = new Basket
            {
                UserId = userId,
                ProductId = request.ProductId,
                Quantity = newQuantity,
                Amount = newQuantity * product.Price
            };
            await _repository.AddItemAsync(newItem, cancellationToken);
        }

        return await GetCartAsync(userId, cancellationToken);
    }

    public async Task<CartResponseDto> RemoveFromCartAsync(int userId, RemoveFromCartRequestDto request, CancellationToken cancellationToken = default)
    {
        var existingItem = await _repository.GetBasketItemAsync(userId, request.ProductId, cancellationToken);
        if (existingItem == null)
            throw new ArgumentException("Item is not in the cart.");

        int newQuantity = existingItem.Quantity - request.Quantity;

        if (newQuantity <= 0)
        {
            // Remove item entirely
            await _repository.RemoveItemAsync(existingItem, cancellationToken);
        }
        else
        {
            // Decrease quantity
            existingItem.Quantity = newQuantity;
            existingItem.Amount = existingItem.Quantity * existingItem.Product.Price;
            await _repository.UpdateItemAsync(existingItem, cancellationToken);
        }

        return await GetCartAsync(userId, cancellationToken);
    }
}
