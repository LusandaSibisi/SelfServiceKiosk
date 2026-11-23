using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore.Storage;
using Microsoft.Extensions.Logging;
using Moq;
using SelfServiceKiosk.Api.DTOs;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;
using SelfServiceKiosk.Api.Services;
using Xunit;

namespace SelfServiceKiosk.Tests.Services
{
    public class CheckoutServiceTests
    {
        private readonly Mock<ICheckoutRepository> _repositoryMock;
        private readonly Mock<ILogger<CheckoutService>> _loggerMock;
        private readonly Mock<IDbContextTransaction> _transactionMock;
        private readonly CheckoutService _service;

        public CheckoutServiceTests()
        {
            _repositoryMock = new Mock<ICheckoutRepository>();
            _loggerMock = new Mock<ILogger<CheckoutService>>();
            _transactionMock = new Mock<IDbContextTransaction>();

            _repositoryMock.Setup(r => r.BeginTransactionAsync(It.IsAny<CancellationToken>()))
                           .ReturnsAsync(_transactionMock.Object);

            _service = new CheckoutService(_repositoryMock.Object, _loggerMock.Object);
        }

        private CheckoutRequestDto GetValidRequest() => new CheckoutRequestDto
        {
            FulfilmentType = "Collection",
            DeliveryAddress = null
        };

        private User GetUser() => new User { UserId = 1 };

        private List<Basket> GetCartItems(decimal price = 50m, int stock = 10, int quantity = 2) => new List<Basket>
        {
            new Basket
            {
                ProductId = 1,
                Quantity = quantity,
                Product = new Product
                {
                    ProductId = 1,
                    Name = "Test Product",
                    Price = price,
                    StockQuantity = stock,
                    IsActive = true
                }
            }
        };

        [Fact]
        public async Task ProcessCheckout_Success_CommitsTransaction()
        {
            // Arrange
            var user = GetUser();
            var cartItems = GetCartItems(price: 50m, stock: 10, quantity: 2); // Total = 100

            _repositoryMock.Setup(r => r.GetUserByIdAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(user);
            _repositoryMock.Setup(r => r.GetWalletBalanceAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(150m);
            _repositoryMock.Setup(r => r.GetCartItemsForCheckoutAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(cartItems);

            // Act
            var result = await _service.ProcessCheckoutAsync(1, GetValidRequest());

            // Assert
            Assert.NotNull(result);
            Assert.Equal(100m, result.TotalAmount);
            _repositoryMock.Verify(r => r.AddOrder(It.IsAny<Order>()), Times.Once);
            _repositoryMock.Verify(r => r.AddTransaction(It.IsAny<Transaction>()), Times.Once);
            _repositoryMock.Verify(r => r.RemoveCartItems(It.IsAny<IEnumerable<Basket>>()), Times.Once);
            _repositoryMock.Verify(r => r.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
            _transactionMock.Verify(t => t.CommitAsync(It.IsAny<CancellationToken>()), Times.Once);
        }

        [Fact]
        public async Task ProcessCheckout_InsufficientBalance_ThrowsAndRollsBack()
        {
            // Arrange
            var user = GetUser();
            var cartItems = GetCartItems(price: 50m, stock: 10, quantity: 2); // Total = 100

            _repositoryMock.Setup(r => r.GetUserByIdAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(user);
            _repositoryMock.Setup(r => r.GetWalletBalanceAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(50m); // Only 50 available
            _repositoryMock.Setup(r => r.GetCartItemsForCheckoutAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(cartItems);

            // Act & Assert
            var ex = await Assert.ThrowsAsync<ArgumentException>(() => _service.ProcessCheckoutAsync(1, GetValidRequest()));
            Assert.Contains("Insufficient wallet balance", ex.Message);

            _transactionMock.Verify(t => t.CommitAsync(It.IsAny<CancellationToken>()), Times.Never);
            _transactionMock.Verify(t => t.RollbackAsync(It.IsAny<CancellationToken>()), Times.Once);
        }

        [Fact]
        public async Task ProcessCheckout_InsufficientStock_ThrowsAndRollsBack()
        {
            // Arrange
            var user = GetUser();
            var cartItems = GetCartItems(price: 50m, stock: 1, quantity: 2); // Quantity 2 > Stock 1

            _repositoryMock.Setup(r => r.GetUserByIdAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(user);
            _repositoryMock.Setup(r => r.GetWalletBalanceAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(150m);
            _repositoryMock.Setup(r => r.GetCartItemsForCheckoutAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(cartItems);

            // Act & Assert
            var ex = await Assert.ThrowsAsync<ArgumentException>(() => _service.ProcessCheckoutAsync(1, GetValidRequest()));
            Assert.Contains("Insufficient stock", ex.Message);

            _transactionMock.Verify(t => t.CommitAsync(It.IsAny<CancellationToken>()), Times.Never);
            _transactionMock.Verify(t => t.RollbackAsync(It.IsAny<CancellationToken>()), Times.Once);
        }

        [Fact]
        public async Task ProcessCheckout_ChangedPrice_UsesCurrentDatabasePrice()
        {
            // Arrange: Product price in DB changed to 60 (from whatever was in the cart initially)
            var user = GetUser();
            var cartItems = GetCartItems(price: 60m, stock: 10, quantity: 2); // Total should be 120

            _repositoryMock.Setup(r => r.GetUserByIdAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(user);
            _repositoryMock.Setup(r => r.GetWalletBalanceAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(150m);
            _repositoryMock.Setup(r => r.GetCartItemsForCheckoutAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(cartItems);

            // Act
            var result = await _service.ProcessCheckoutAsync(1, GetValidRequest());

            // Assert
            Assert.Equal(120m, result.TotalAmount); // Validates that price snapshot uses current price (60 * 2)
            Assert.Equal(120m, cartItems[0].Product.Price * cartItems[0].Quantity);
            _transactionMock.Verify(t => t.CommitAsync(It.IsAny<CancellationToken>()), Times.Once);
        }
    }
}
