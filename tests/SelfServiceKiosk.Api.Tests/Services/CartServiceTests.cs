using Moq;
using SelfServiceKiosk.Api.DTOs.Cart;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;
using SelfServiceKiosk.Api.Services;

namespace SelfServiceKiosk.Api.Tests.Services;

public class CartServiceTests
{
    private readonly Mock<ICartRepository> _repository = new();
    private readonly CartService _sut;

    public CartServiceTests()
    {
        _sut = new CartService(_repository.Object);
    }

    [Fact]
    public async Task AddToCartAsync_NewItem_CreatesNewBasketRow()
    {
        // Arrange
        var product = new Product { ProductId = 1, Name = "Test", Price = 10m, StockQuantity = 10, IsActive = true };
        _repository.Setup(r => r.GetProductByIdAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(product);
        _repository.Setup(r => r.GetBasketItemAsync(1, 1, It.IsAny<CancellationToken>())).ReturnsAsync((Basket?)null);

        // Act
        var result = await _sut.AddToCartAsync(1, new AddToCartRequestDto { ProductId = 1, Quantity = 2 });

        // Assert
        _repository.Verify(r => r.AddItemAsync(It.IsAny<Basket>(), It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task AddToCartAsync_ExistingItem_IncreasesQuantity()
    {
        // Arrange
        var product = new Product { ProductId = 1, Name = "Test", Price = 10m, StockQuantity = 10, IsActive = true };
        var existingBasket = new Basket { BasketId = 1, UserId = 1, ProductId = 1, Quantity = 2, Product = product };

        _repository.Setup(r => r.GetProductByIdAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(product);
        _repository.Setup(r => r.GetBasketItemAsync(1, 1, It.IsAny<CancellationToken>())).ReturnsAsync(existingBasket);

        // Act
        await _sut.AddToCartAsync(1, new AddToCartRequestDto { ProductId = 1, Quantity = 3 });

        // Assert
        Assert.Equal(5, existingBasket.Quantity); // 2 + 3 = 5
        _repository.Verify(r => r.UpdateItemAsync(existingBasket, It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task AddToCartAsync_ExceedsStock_ThrowsArgumentException()
    {
        // Arrange
        var product = new Product { ProductId = 1, Name = "Test", Price = 10m, StockQuantity = 5, IsActive = true };
        _repository.Setup(r => r.GetProductByIdAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(product);
        _repository.Setup(r => r.GetBasketItemAsync(1, 1, It.IsAny<CancellationToken>())).ReturnsAsync((Basket?)null);

        // Act & Assert
        await Assert.ThrowsAsync<ArgumentException>(() =>
            _sut.AddToCartAsync(1, new AddToCartRequestDto { ProductId = 1, Quantity = 10 }));
    }

    [Fact]
    public async Task RemoveFromCartAsync_ReducingToZero_RemovesItem()
    {
        // Arrange
        var product = new Product { ProductId = 1, Price = 10m };
        var existingBasket = new Basket { BasketId = 1, UserId = 1, ProductId = 1, Quantity = 2, Product = product };

        _repository.Setup(r => r.GetBasketItemAsync(1, 1, It.IsAny<CancellationToken>())).ReturnsAsync(existingBasket);

        // Act
        await _sut.RemoveFromCartAsync(1, new RemoveFromCartRequestDto { ProductId = 1, Quantity = 2 });

        // Assert
        _repository.Verify(r => r.RemoveItemAsync(existingBasket, It.IsAny<CancellationToken>()), Times.Once);
    }
}
