using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore.Storage;
using Microsoft.Extensions.Logging;
using Moq;
using SelfServiceKiosk.Api.Interfaces;
using SelfServiceKiosk.Api.Models;
using SelfServiceKiosk.Api.Services;
using Xunit;

namespace SelfServiceKiosk.Tests.Services
{
    public class OrderServiceTests
    {
        private readonly Mock<IOrderRepository> _repositoryMock;
        private readonly Mock<ILogger<OrderService>> _loggerMock;
        private readonly Mock<IDbContextTransaction> _transactionMock;
        private readonly OrderService _service;

        public OrderServiceTests()
        {
            _repositoryMock = new Mock<IOrderRepository>();
            _loggerMock = new Mock<ILogger<OrderService>>();
            _transactionMock = new Mock<IDbContextTransaction>();

            _repositoryMock.Setup(r => r.BeginTransactionAsync(It.IsAny<CancellationToken>()))
                           .ReturnsAsync(_transactionMock.Object);

            _service = new OrderService(_repositoryMock.Object, _loggerMock.Object);
        }

        private Order GetOrder(string fulfilment, string currentStatus) => new Order
        {
            OrderId = 1,
            UserId = 1,
            FulfilmentType = fulfilment,
            Status = currentStatus,
            TotalAmount = 150m,
            OrderItems = new List<OrderItem>
            {
                new OrderItem { ProductId = 1, Quantity = 2, Product = new Product { StockQuantity = 5 } }
            }
        };

        [Fact]
        public async Task UpdateStatus_CollectionFlow_Valid()
        {
            var order = GetOrder("Collection", "Placed");
            _repositoryMock.Setup(r => r.GetOrderByIdAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(order);

            await _service.UpdateOrderStatusAsync(1, "Ready for collection");
            Assert.Equal("Ready for collection", order.Status);

            await _service.UpdateOrderStatusAsync(1, "Completed");
            Assert.Equal("Completed", order.Status);
        }

        [Fact]
        public async Task UpdateStatus_DeliveryFlow_Valid()
        {
            var order = GetOrder("Delivery", "Placed");
            _repositoryMock.Setup(r => r.GetOrderByIdAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(order);

            await _service.UpdateOrderStatusAsync(1, "Out for delivery");
            Assert.Equal("Out for delivery", order.Status);

            await _service.UpdateOrderStatusAsync(1, "Completed");
            Assert.Equal("Completed", order.Status);
        }

        [Fact]
        public async Task UpdateStatus_CancelFromPlaced_RefundsAndReturnsStock()
        {
            var order = GetOrder("Delivery", "Placed");
            var initialStock = order.OrderItems.First().Product.StockQuantity;

            _repositoryMock.Setup(r => r.GetOrderByIdAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(order);

            await _service.UpdateOrderStatusAsync(1, "Cancelled");

            Assert.Equal("Cancelled", order.Status);
            Assert.Equal(initialStock + 2, order.OrderItems.First().Product.StockQuantity);
            _repositoryMock.Verify(r => r.AddTransaction(It.Is<Transaction>(t =>
                t.TransactionType == "Credit" && t.TransactionAmount == 150m)), Times.Once);
            _transactionMock.Verify(t => t.CommitAsync(It.IsAny<CancellationToken>()), Times.Once);
        }

        [Fact]
        public async Task UpdateStatus_CancelAfterPlaced_Throws()
        {
            var order = GetOrder("Delivery", "Out for delivery");
            _repositoryMock.Setup(r => r.GetOrderByIdAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(order);

            var ex = await Assert.ThrowsAsync<ArgumentException>(() => _service.UpdateOrderStatusAsync(1, "Cancelled"));
            Assert.Contains("Cancellation is only allowed from 'Placed'", ex.Message);
        }

        [Fact]
        public async Task UpdateStatus_DeliveryCannotGoToReadyForCollection_Throws()
        {
            var order = GetOrder("Delivery", "Placed");
            _repositoryMock.Setup(r => r.GetOrderByIdAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(order);

            var ex = await Assert.ThrowsAsync<ArgumentException>(() => _service.UpdateOrderStatusAsync(1, "Ready for collection"));
            Assert.Contains("must move to 'Out for delivery'", ex.Message);
        }

        [Fact]
        public async Task UpdateStatus_CannotSkipSteps_Throws()
        {
            var order = GetOrder("Collection", "Placed");
            _repositoryMock.Setup(r => r.GetOrderByIdAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(order);

            var ex = await Assert.ThrowsAsync<ArgumentException>(() => _service.UpdateOrderStatusAsync(1, "Completed"));
            Assert.Contains("must move to 'Ready for collection'", ex.Message);
        }

        [Fact]
        public async Task CancelOrder_Throws_WhenUserDoesNotOwnOrder()
        {
            var order = GetOrder("Delivery", "Placed");
            order.UserId = 2;

            _repositoryMock.Setup(r => r.GetOrderByIdAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(order);

            var ex = await Assert.ThrowsAsync<ArgumentException>(() => _service.CancelOrderAsync(1, 1));
            Assert.Contains("You do not have permission to cancel this order", ex.Message);
        }

        [Fact]
        public async Task CancelOrder_Throws_WhenOrderNotFound()
        {
            _repositoryMock.Setup(r => r.GetOrderByIdAsync(99, It.IsAny<CancellationToken>())).ReturnsAsync((Order?)null);

            var ex = await Assert.ThrowsAsync<ArgumentException>(() => _service.CancelOrderAsync(1, 99));
            Assert.Contains("Order not found", ex.Message);
        }

        [Fact]
        public async Task UpdateStatus_Throws_WhenOrderNotFound()
        {
            _repositoryMock.Setup(r => r.GetOrderByIdAsync(99, It.IsAny<CancellationToken>())).ReturnsAsync((Order?)null);

            var ex = await Assert.ThrowsAsync<ArgumentException>(() => _service.UpdateOrderStatusAsync(99, "Completed"));
            Assert.Contains("Order not found", ex.Message);
        }

        [Fact]
        public async Task GetMyOrders_ReturnsList()
        {
            var orders = new List<Order> { GetOrder("Collection", "Placed") };
            _repositoryMock.Setup(r => r.GetUserOrdersAsync(1, It.IsAny<CancellationToken>())).ReturnsAsync(orders);

            var result = await _service.GetMyOrdersAsync(1);

            Assert.Single(result);
        }

        [Fact]
        public async Task GetAllOrders_ReturnsPagedResult()
        {
            var orders = new List<Order> { GetOrder("Collection", "Placed") };
            _repositoryMock.Setup(r => r.GetAllOrdersAsync(1, 10, null, It.IsAny<CancellationToken>()))
                           .ReturnsAsync((orders, 1));

            var result = await _service.GetAllOrdersAsync(1, 10, null);

            Assert.Equal(1, result.TotalCount);
        }
    }
}
